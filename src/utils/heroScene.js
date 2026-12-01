// Hero 作品圖譜的 3D 版（three.js）。只由 HeroGraph 動態載入，是獨立的 chunk。
//
// WebGL 只畫光點與連線；文字、連結與焦點框仍是 HeroGraph 的 SVG，
// 每一格把節點投影回 SVG 座標，用 transform 讓它們跟著 3D 節點移動。
// 相機讓 z=0 平面剛好等於 SVG 的 viewBox，所以深度為 0 時和平面圖譜完全重合，
// 切換時不會跳動。
//
// 動態只有一個主題：光沿著關係傳遞。
// - 展開：光從中心走到作品、再走到技術，走到哪裡，哪裡才立體起來（每次造訪一次）。
// - 平常：每 8 秒傳一次同樣的光，其餘時間只有很慢的擺動；兩者都能用暫停鍵關掉。
// - 指到作品：光先到它的技術，再到共用這些技術的其他作品。
// - 點下去：鏡頭短推，光點由 HeroGraph 交給 View Transition 帶進案例頁。
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  ColorManagement,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

// 顏色直接來自 CSS token（sRGB），shader 原樣輸出，不做色彩空間轉換
ColorManagement.enabled = false;

const VIEW = { w: 600, h: 520 };
// 畫布比 SVG 大一圈，光暈與靠近鏡頭的節點才不會被切掉；Hero.css 的 .hg-canvas 要一致
const PAD = 1.3;
const CAMERA_Z = 800;
const UNFOLD_DELAY = 0.45;
const UNFOLD_TIME = 1.1;
const FLY_TIME = 0.26;

// 自動傳遞：間隔、依序出發的時間差，以及光走完一條線的時間（秒）
const BEAT = 8;
const BEAT_REST = 3.2; // 傳完並淡去後的時間點，從這裡等下一次
const TRUNK_TIME = 0.6;
const BRANCH_TIME = 0.55;
const STAGGER = 0.12;
// 指到作品：第一段到技術，第二段到相關作品，停留時每 3.2 秒再傳一次
const HOP_TIME = 0.4;
const HOVER_LOOP = 3.2;
const FLASH_TIME = 0.9;
// 暫停後還要畫多久，讓轉場收尾
const SETTLE = 3;

const EDGE_FADE = /* glsl */ `
  uniform vec2 uResolution;
  float edgeFade() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    vec2 f = smoothstep(vec2(0.0), vec2(0.06), uv) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - uv);
    return f.x * f.y;
  }
`;

const POINT_VERTEX = /* glsl */ `
  attribute float aSize;   // 含光暈的直徑（SVG 單位）
  attribute float aCore;   // 核心佔直徑的比例
  attribute float aKind;   // 1 技術、2 作品、3 中心
  attribute vec3 aState;   // x：點亮、y：淡出、z：光剛傳到
  uniform float uScale;
  uniform float uUnfold;
  varying float vCore;
  varying float vKind;
  varying vec3 vState;
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale / -mv.z;
    vCore = aCore;
    vKind = aKind;
    vState = aState;
    vDepth = mix(1.0, smoothstep(-220.0, 160.0, position.z), uUnfold);
  }
`;

const POINT_FRAGMENT = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uMuted;
  uniform float uDark;
  uniform float uBeat;
  uniform float uUnfold;
  varying float vCore;
  varying float vKind;
  varying vec3 vState;
  varying float vDepth;
  ${EDGE_FADE}
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float d = length(p);
    if (d > 1.0) discard;

    float amber = max(step(1.5, vKind), max(vState.x, vState.z * 0.85));
    vec3 color = mix(uMuted, uLight, amber);

    // 離鏡頭遠的節點邊緣較柔，做出景深
    float soft = mix(0.35, 0.12, vDepth);
    float core = 1.0 - smoothstep(vCore * (1.0 - soft), vCore * (1.0 + soft * 0.5), d);
    // 光從左上方來，用明暗讓光點成為球體
    vec2 n = p / vCore;
    float facing = dot(vec3(n, sqrt(max(0.0, 1.0 - dot(n, n)))), normalize(vec3(-0.5, -0.6, 0.65)));
    vec3 sphere = color * mix(0.7, 1.05, smoothstep(-0.3, 0.8, facing));
    sphere = mix(sphere, vec3(1.0), smoothstep(0.86, 1.0, facing) * 0.7);
    color = mix(color, sphere, core * uUnfold);

    float falloff = pow(1.0 - d, 2.4);
    float halo = falloff * amber * (0.3 + 0.35 * vState.x + 0.45 * vState.z) * mix(0.8, 1.25, uDark);

    // 光出發時，中心向外擴散一圈
    float ringR = clamp(uBeat / 1.4, 0.0, 1.0);
    float ring = step(2.5, vKind) * step(0.001, uBeat) * (1.0 - smoothstep(0.0, 0.025, abs(d - mix(0.3, 0.9, ringR)))) * (1.0 - ringR) * 0.6;

    float presence = mix(0.72, 1.0, vDepth);
    presence *= 1.0 - 0.65 * vState.y;
    float fade = edgeFade() * presence;
    float solid = core * fade;
    float glow = max(halo, ring) * (1.0 - core) * fade;
    // 預乘 alpha：深色主題的光暈偏加亮，淺色主題用一般混合，才不會洗白
    gl_FragColor = vec4(color * (solid + glow), solid + glow * mix(1.0, 0.45, uDark));
  }
`;

// 連線是面向螢幕的細長四邊形，寬度以像素計算（WebGL 的線固定 1px）
const LINE_VERTEX = /* glsl */ `
  attribute vec3 aStart;
  attribute vec3 aEnd;
  attribute vec2 aLine;    // x：寬度（px）、y：透明度
  attribute vec3 aState;   // x：點亮、y：淡出、z：點亮的長度（0–1）
  attribute vec2 aFlow;    // x：光的位置（負值為沒有）、y：方向，-1 為反向
  uniform vec2 uResolution;
  uniform float uDpr;
  uniform float uUnfold;
  varying float vAlong;
  varying float vSide;
  varying float vHalf;
  varying vec2 vLine;
  varying vec3 vState;
  varying float vHead;
  varying float vDepth;
  void main() {
    vec4 a = projectionMatrix * modelViewMatrix * vec4(aStart, 1.0);
    vec4 b = projectionMatrix * modelViewMatrix * vec4(aEnd, 1.0);
    vec2 dir = (b.xy / b.w - a.xy / a.w) * uResolution;
    dir /= max(length(dir), 0.001);
    vec4 clip = mix(a, b, position.x);
    float nearness = mix(1.0, ${CAMERA_Z.toFixed(1)} / clip.w, uUnfold);
    float halfWidth = (aLine.x * nearness * (1.0 + aState.x * 0.5) * 0.5 + 2.0) * uDpr;
    clip.xy += vec2(-dir.y, dir.x) * position.y * halfWidth * 2.0 / uResolution * clip.w;
    gl_Position = clip;
    vAlong = aFlow.y < 0.0 ? 1.0 - position.x : position.x;
    vHead = aFlow.x;
    vSide = position.y * halfWidth;
    vHalf = halfWidth - 2.0 * uDpr;
    vLine = aLine;
    vState = aState;
    vDepth = mix(1.0, smoothstep(-220.0, 160.0, mix(aStart.z, aEnd.z, position.x)), uUnfold);
  }
`;

const LINE_FRAGMENT = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uSignal;
  uniform float uDpr;
  varying float vAlong;
  varying float vSide;
  varying float vHalf;
  varying vec2 vLine;
  varying vec3 vState;
  varying float vHead;
  varying float vDepth;
  ${EDGE_FADE}
  void main() {
    float body = 1.0 - smoothstep(vHalf - 0.5 * uDpr, vHalf + 0.5 * uDpr, abs(vSide));
    float wide = 1.0 - smoothstep(0.0, vHalf + 2.0 * uDpr, abs(vSide));

    // 沿線傳遞的光：頭亮尾淡
    float behind = vHead - vAlong;
    float comet = step(0.0, vHead) * step(0.0, behind) * (1.0 - smoothstep(0.0, 0.25, behind));
    comet *= (1.0 - vState.y) * wide;

    // 光走過的部分才變成琥珀色
    float lit = vState.x * (1.0 - smoothstep(vState.z, vState.z + 0.03, vAlong));
    float presence = mix(0.72, 1.0, vDepth) * (1.0 - 0.7 * vState.y);
    float line = body * mix(vLine.y, 0.9, lit) * presence;
    float alpha = max(line, comet) * edgeFade();
    vec3 color = mix(uSignal, uLight, max(lit, comet));
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t * t;
// 光在線上的位置；超過 1 的部分讓尾巴走完，其他時間是 -1
const headAt = (time, start, duration) => {
  const at = (time - start) / duration;
  return at >= 0 && at <= 1.25 ? at : -1;
};
// 光傳到後的餘光，從 1 淡到 0
const flashAt = (time, arrival) => (time >= arrival ? clamp01(1 - (time - arrival) / FLASH_TIME) : 0);
// 和畫面更新率無關的逼近
const approach = (from, to, speed, dt) => from + (to - from) * (1 - Math.exp(-speed * dt));

// 技術跟著所屬作品的深度，再前後錯開一點；兩者往同方向移動，轉動時文字才不會互相蓋住
const skillDepth = (skill, index, workZ) =>
  (skill.works.reduce((sum, slug) => sum + workZ[slug], 0) / skill.works.length) * 0.8 + (index % 2 ? -25 : 25);

const readPalette = () => {
  const style = getComputedStyle(document.documentElement);
  const color = (name) => new Color(style.getPropertyValue(name).trim());
  const bg = color("--bg");
  return {
    light: color("--light"),
    signal: color("--signal"),
    muted: color("--text-muted"),
    dark: bg.r + bg.g + bg.b < 1.5 ? 1 : 0,
  };
};

/**
 * @param root        .hero-graph，畫布會放在 SVG 前面
 * @param svg         HeroGraph 的 SVG；帶 data-node 的元素會跟著同名節點移動
 * @param graph       { hub, works, skills }
 * @param instant     true 時略過展開動畫（再次回到首頁）
 * @param paused      true 時不自動播放，也不跟著滑鼠轉動；指到作品仍會點亮
 * @param allowSlow   true 時允許軟體算圖（只給 ?hero=3d 測試用）
 * @param onFail      WebGL 中斷或太慢時呼叫，由 HeroGraph 換回 SVG
 */
export function createHeroScene({ root, svg, graph, instant, paused, allowSlow, onFail }) {
  const canvas = document.createElement("canvas");
  canvas.className = "hg-canvas";
  canvas.setAttribute("aria-hidden", "true");

  // 沒有 WebGL2 或只有軟體算圖時，這裡會丟出例外
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    failIfMajorPerformanceCaveat: !allowSlow,
  });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const viewHeight = VIEW.h * PAD;
  const fov = (2 * Math.atan(viewHeight / 2 / CAMERA_Z) * 180) / Math.PI;
  const camera = new PerspectiveCamera(fov, VIEW.w / VIEW.h, 10, 3000);
  camera.position.z = CAMERA_Z;

  /* ---------------- 節點 ---------------- */
  const makeNode = (id, source, kind, look, z, slugs) => ({
    id,
    kind,
    slugs,
    svgX: source.x,
    svgY: source.y,
    base: new Vector3(source.x - VIEW.w / 2, VIEW.h / 2 - source.y, z),
    world: new Vector3(),
    lit: 0,
    dim: 0,
    arrival: 0, // 自動傳遞時，光傳到這個節點的時間
    ...look,
  });

  const hub = makeNode("hub", graph.hub, 3, { size: 76, core: 0.24 }, 0, []);
  const workZ = Object.fromEntries(graph.works.map((work) => [work.slug, work.z ?? 0]));
  const works = graph.works.map((work) =>
    makeNode(work.slug, work, 2, { size: 60, core: 0.25 }, workZ[work.slug], [work.slug]),
  );
  const skills = graph.skills.map((skill, i) =>
    makeNode(skill.id, skill, 1, { size: 32, core: 0.25 }, skillDepth(skill, i, workZ), skill.works),
  );
  const nodes = [...skills, hub, ...works];
  const workBySlug = Object.fromEntries(works.map((node) => [node.id, node]));

  works.forEach((node, i) => {
    node.arrival = i * STAGGER + TRUNK_TIME;
  });
  skills.forEach((node) => {
    node.arrival = Math.min(...node.slugs.map((slug) => workBySlug[slug].arrival)) + BRANCH_TIME;
  });

  const edge = (from, to, work, look) => ({ from, to, work, level: 0, reach: 0, dir: 1, ...look });
  const edges = [
    ...skills.flatMap((skill) =>
      skill.slugs.map((slug) => edge(workBySlug[slug], skill, workBySlug[slug], { width: 1.2, alpha: 0.55, trunk: false })),
    ),
    ...works.map((work) => edge(hub, work, work, { width: 1.6, alpha: 0.7, trunk: true })),
  ];

  /* ---------------- 幾何 ---------------- */
  const total = nodes.length;
  const dynamic = (array, size, Type = BufferAttribute) => new Type(array, size).setUsage(DynamicDrawUsage);

  const pointPosition = dynamic(new Float32Array(total * 3), 3);
  const pointState = dynamic(new Float32Array(total * 3), 3);
  const pointSize = new Float32Array(total);
  const pointCore = new Float32Array(total);
  const pointKind = new Float32Array(total);
  nodes.forEach((node, i) => {
    pointSize[i] = node.size;
    pointCore[i] = node.core;
    pointKind[i] = node.kind;
  });

  const pointGeometry = new BufferGeometry();
  pointGeometry.setAttribute("position", pointPosition);
  pointGeometry.setAttribute("aState", pointState);
  pointGeometry.setAttribute("aSize", new BufferAttribute(pointSize, 1));
  pointGeometry.setAttribute("aCore", new BufferAttribute(pointCore, 1));
  pointGeometry.setAttribute("aKind", new BufferAttribute(pointKind, 1));

  const lineStart = dynamic(new Float32Array(edges.length * 3), 3, InstancedBufferAttribute);
  const lineEnd = dynamic(new Float32Array(edges.length * 3), 3, InstancedBufferAttribute);
  const lineState = dynamic(new Float32Array(edges.length * 3), 3, InstancedBufferAttribute);
  const lineFlow = dynamic(new Float32Array(edges.length * 2), 2, InstancedBufferAttribute);
  const lineStyle = new Float32Array(edges.flatMap(({ width, alpha }) => [width, alpha]));

  const lineGeometry = new InstancedBufferGeometry();
  lineGeometry.instanceCount = edges.length;
  lineGeometry.setAttribute("position", new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3));
  lineGeometry.setIndex([0, 1, 2, 0, 2, 3]);
  lineGeometry.setAttribute("aStart", lineStart);
  lineGeometry.setAttribute("aEnd", lineEnd);
  lineGeometry.setAttribute("aState", lineState);
  lineGeometry.setAttribute("aLine", new InstancedBufferAttribute(lineStyle, 2));
  lineGeometry.setAttribute("aFlow", lineFlow);

  /* ---------------- 材質 ---------------- */
  const uniforms = {
    uLight: { value: new Color() },
    uSignal: { value: new Color() },
    uMuted: { value: new Color() },
    uDark: { value: 1 },
    uBeat: { value: -1 },
    uUnfold: { value: 0 },
    uScale: { value: 1 },
    uDpr: { value: 1 },
    uResolution: { value: new Vector2(1, 1) },
  };
  const material = (vertexShader, fragmentShader) =>
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
    });
  const lineMaterial = material(LINE_VERTEX, LINE_FRAGMENT);
  const pointMaterial = material(POINT_VERTEX, POINT_FRAGMENT);
  // 四邊形的正反面取決於線的方向，兩面都要畫
  lineMaterial.side = 2;

  const lines = new Mesh(lineGeometry, lineMaterial);
  const points = new Points(pointGeometry, pointMaterial);
  lines.renderOrder = 0;
  points.renderOrder = 1;
  // 頂點每格都在變，不用 three 的包圍球裁切
  lines.frustumCulled = false;
  points.frustumCulled = false;
  scene.add(lines, points);

  /* ---------------- 狀態 ---------------- */
  // SVG 裡跟著節點移動的群組
  const followers = nodes
    .map((node) => [node, svg.querySelector(`[data-node="${CSS.escape(node.id)}"]`)])
    .filter(([, element]) => element);

  // 每件作品的相關作品（共用至少一項技術）
  const near = new Map(
    works.map(({ id }) => [id, new Set(skills.filter((skill) => skill.slugs.includes(id)).flatMap((skill) => skill.slugs))]),
  );

  let active = null;
  let flight = null;
  let isPaused = paused;
  let elapsed = 0; // 場景總時間
  let hovered = 0; // 指到目前作品多久了
  let wakeUntil = SETTLE; // 暫停時畫到這個時間為止
  // 自動傳遞的時間：第一次和展開同步；回到首頁時先安靜一下
  let beat = instant ? BEAT_REST : -UNFOLD_DELAY;
  let sway = 0; // 擺動的時間，指到作品時停住，目標才不會跑掉
  let yaw = 0;
  let pitch = 0;
  let maxDpr = 2;
  const pointer = { x: 0, y: 0 };

  const applyPalette = () => {
    const palette = readPalette();
    uniforms.uLight.value.copy(palette.light);
    uniforms.uSignal.value.copy(palette.signal);
    uniforms.uMuted.value.copy(palette.muted);
    uniforms.uDark.value = palette.dark;
  };

  const projected = new Vector3();
  const rotate = (base, depth, target) => {
    const z0 = base.z * depth;
    const x = base.x * Math.cos(yaw) + z0 * Math.sin(yaw);
    const z1 = -base.x * Math.sin(yaw) + z0 * Math.cos(yaw);
    return target.set(
      x,
      base.y * Math.cos(pitch) - z1 * Math.sin(pitch),
      base.y * Math.sin(pitch) + z1 * Math.cos(pitch),
    );
  };

  // 指到作品時，光在這條線上的角色：1 從作品到技術、2 從技術到相關作品、0 無關
  const roleOf = ({ trunk, from, to, work }) => {
    if (!active) return 0;
    if (work.id === active) return trunk ? 0 : 1;
    return !trunk && from.kind === 2 && to.slugs.includes(active) ? 2 : 0;
  };

  const updateEdge = (item, index, dt) => {
    const { from, to, work, trunk } = item;
    const role = roleOf(item);
    const isOwnTrunk = trunk && work.id === active;
    const start = role === 2 ? HOP_TIME : 0;
    let head = -1;

    if (role) {
      if (item.level < 0.05) item.reach = 0;
      item.dir = role === 2 ? -1 : 1;
      item.reach = Math.max(item.reach, clamp01((hovered - start) / HOP_TIME));
      head = headAt(hovered % HOVER_LOOP, start, HOP_TIME);
    } else if (isOwnTrunk) {
      item.reach = 1;
    } else if (!active && !flight && !isPaused) {
      item.dir = 1;
      head = trunk ? headAt(beat, work.arrival - TRUNK_TIME, TRUNK_TIME) : headAt(beat, work.arrival, BRANCH_TIME);
    }
    // 第二段較淡，看得出是間接的關係
    item.level = approach(item.level, role === 1 || isOwnTrunk ? 1 : role === 2 ? 0.45 : 0, role || isOwnTrunk ? 12 : 8, dt);

    lineStart.setXYZ(index, from.world.x, from.world.y, from.world.z);
    lineEnd.setXYZ(index, to.world.x, to.world.y, to.world.z);
    lineState.setXYZ(index, item.level, role ? 0 : work.dim, item.reach);
    lineFlow.setXY(index, head, item.dir);
  };

  const update = (dt) => {
    elapsed += dt;
    const intro = elapsed - UNFOLD_DELAY;
    const unfold = instant ? 1 : easeOut(clamp01((intro - TRUNK_TIME) / UNFOLD_TIME));
    uniforms.uUnfold.value = unfold;

    if (active) {
      hovered += dt;
      // 打斷自動傳遞；離開後先安靜，不會馬上又動起來
      if (beat > 0) beat = BEAT_REST;
    } else if (!flight && !isPaused) {
      beat += dt;
      if (beat > BEAT) beat = 0;
    }
    uniforms.uBeat.value = beat;

    if (!active && !flight && !isPaused) {
      sway += dt * unfold;
      yaw = approach(yaw, (0.16 * Math.sin(sway * 0.3) + pointer.x * 0.26) * unfold, 2.5, dt);
      pitch = approach(pitch, (0.05 * Math.sin(sway * 0.22) + pointer.y * 0.13) * unfold, 2.5, dt);
    }

    const activeNode = workBySlug[active];
    nodes.forEach((node, i) => {
      const isLit = Boolean(active) && node.slugs.includes(active);
      // 共用技術的作品不淡出，第二段的光會傳到它們
      const isNear = node.kind === 2 && !isLit && near.get(active)?.has(node.id);
      // 技術要等光傳到才亮，作品本身立刻回應
      const arrived = node === activeNode || hovered >= HOP_TIME;
      node.lit = approach(node.lit, isLit && arrived ? 1 : 0, 9, dt);
      node.dim = approach(node.dim, active && !isLit && !isNear && node !== hub ? 1 : 0, 8, dt);

      let flash = 0;
      if (isNear) flash = flashAt(hovered % HOVER_LOOP, HOP_TIME * 2);
      else if (!active && !isPaused && node !== hub) flash = flashAt(beat, node.arrival);

      // 光傳到哪個節點，哪個節點才展開深度
      const open = instant ? 1 : easeOut(clamp01((intro - node.arrival + 0.1) / UNFOLD_TIME));
      rotate(node.base, open, node.world);
      // 點亮的節點往鏡頭靠近一點；作品本身移動較少，才不會從游標下跑走
      node.world.z += node.lit * open * (node.kind === 2 ? 30 : 45);

      pointPosition.setXYZ(i, node.world.x, node.world.y, node.world.z);
      pointState.setXYZ(i, node.lit, node.dim, flash);
    });

    edges.forEach((item, i) => updateEdge(item, i, dt));

    for (const attribute of [pointPosition, pointState, lineStart, lineEnd, lineState, lineFlow]) {
      attribute.needsUpdate = true;
    }

    if (flight) {
      flight.time += dt;
      const t = easeIn(clamp01(flight.time / FLY_TIME));
      const target = flight.node.world;
      // 只往目標推一段，剩下的距離由換頁轉場接手；z 停在所有節點前面
      const z = Math.max(target.z + 320, 430);
      camera.position.set(target.x * t * 0.5, target.y * t * 0.5, CAMERA_Z + (z - CAMERA_Z) * t * 0.6);
    }
    camera.updateMatrixWorld();
  };

  const syncLabels = () => {
    for (const [node, element] of followers) {
      projected.copy(node.world).project(camera);
      const x = VIEW.w / 2 + (projected.x * VIEW.w * PAD) / 2;
      const y = VIEW.h / 2 - (projected.y * VIEW.h * PAD) / 2;
      element.setAttribute("transform", `translate(${(x - node.svgX).toFixed(2)} ${(y - node.svgY).toFixed(2)})`);
    }
  };

  const render = (dt) => {
    update(dt);
    syncLabels();
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.getDrawingBufferSize(uniforms.uResolution.value);
    uniforms.uDpr.value = dpr;
    // 直徑 1 單位的點在 z=0 時佔 bufferHeight / viewHeight 像素
    uniforms.uScale.value = (uniforms.uResolution.value.y / viewHeight) * CAMERA_Z;
    render(0);
  };

  /* ---------------- 播放與暫停 ---------------- */
  let frame = null;
  let last = 0;
  let inView = true;
  const slow = { frames: 0, time: 0 };

  // 太慢時先降解析度，還是不行就換回 SVG
  const watchSpeed = (ms) => {
    if (allowSlow || ms > 250) return; // 分頁被節流時不算
    slow.frames += 1;
    slow.time += ms;
    if (slow.frames < 90) return;
    const average = slow.time / slow.frames;
    slow.frames = 0;
    slow.time = 0;
    if (average < 45) return;
    if (maxDpr > 1) {
      maxDpr = 1;
      resize();
    } else {
      onFail();
    }
  };

  const tick = (now) => {
    frame = window.requestAnimationFrame(tick);
    const ms = last ? now - last : 16;
    last = now;
    render(Math.min(ms, 50) / 1000);
    watchSpeed(ms);
    // 暫停且轉場都收尾了就不再重畫
    if (isPaused && !active && !flight && elapsed > wakeUntil) stop();
  };
  const stop = () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = null;
  };
  const start = () => {
    if (frame || !inView || document.hidden) return;
    last = 0;
    frame = window.requestAnimationFrame(tick);
  };
  const wake = () => {
    wakeUntil = elapsed + SETTLE;
    start();
  };

  /* ---------------- 事件 ---------------- */
  const area = root.closest(".hero") ?? root;
  const onPointerMove = (event) => {
    const rect = area.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  };
  const onPointerLeave = () => {
    pointer.x = 0;
    pointer.y = 0;
  };
  const onVisibility = () => (document.hidden ? stop() : start());
  const onThemeChange = () => {
    applyPalette();
    render(0);
  };
  const onContextLost = (event) => {
    event.preventDefault();
    onFail();
  };

  const resizeObserver = new ResizeObserver(resize);
  const viewObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) start();
    else stop();
  });
  const themeObserver = new MutationObserver(onThemeChange);
  const schemeQuery = window.matchMedia("(prefers-color-scheme: light)");

  root.prepend(canvas);
  applyPalette();
  resize();
  resizeObserver.observe(canvas);
  viewObserver.observe(canvas);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  schemeQuery.addEventListener("change", onThemeChange);
  area.addEventListener("pointermove", onPointerMove);
  area.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);
  start();

  return {
    setActive(slug) {
      if (flight || slug === active) return;
      if (slug) hovered = 0;
      active = slug;
      wake();
    },
    setPaused(value) {
      if (value === isPaused) return;
      isPaused = value;
      beat = BEAT_REST;
      wake();
    },
    flyTo(slug) {
      if (slug !== active) hovered = 0;
      active = slug;
      flight = { node: workBySlug[slug], time: 0 };
      wake();
    },
    // 節點目前因透視放大了幾倍
    scaleOf(slug) {
      return CAMERA_Z / (camera.position.z - workBySlug[slug].world.z);
    },
    dispose() {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      schemeQuery.removeEventListener("change", onThemeChange);
      area.removeEventListener("pointermove", onPointerMove);
      area.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      for (const [, element] of followers) element.removeAttribute("transform");
      lineGeometry.dispose();
      pointGeometry.dispose();
      lineMaterial.dispose();
      pointMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

export const FLY_MS = FLY_TIME * 1000;
