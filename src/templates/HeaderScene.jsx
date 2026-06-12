import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function Scene({ cursorRef }) {
  const rigRef = useRef(null);

  useFrame(() => {
    const rig = rigRef.current;
    if (!rig) return;
    const cursor = cursorRef.current;
    rig.position.x = THREE.MathUtils.lerp(rig.position.x, cursor.x * 0.12, 0.035);
    rig.position.y = THREE.MathUtils.lerp(rig.position.y, cursor.y * 0.06, 0.035);
  });

  return (
    <>
      <ambientLight intensity={0.18} color="#ffffff" />
      <group ref={rigRef}>
        <mesh position={[-1.9, 0.55, -1.4]} scale={[1.45, 0.55, 1]}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.045} depthWrite={false} />
        </mesh>
        <mesh position={[0.15, 0.2, -1.5]} scale={[2.2, 0.42, 1]}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color="#f7fbff" transparent opacity={0.035} depthWrite={false} />
        </mesh>
        <mesh position={[2.25, -0.38, -1.35]} scale={[1.35, 0.62, 1]}>
          <circleGeometry args={[1, 48]} />
          <meshBasicMaterial color="#9fdfff" transparent opacity={0.04} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

function HeaderScene({ cursorRef }) {
  return (
    <div className="header-scene" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.2], fov: 32 }}
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <Scene cursorRef={cursorRef} />
      </Canvas>
    </div>
  );
}

export default HeaderScene;
