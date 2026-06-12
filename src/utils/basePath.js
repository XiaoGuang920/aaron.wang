const baseUrl = import.meta.env.BASE_URL;

export const withBasePath = (path) => `${baseUrl}${path.replace(/^\/+/, "")}`;

export const routerBasename =
  baseUrl === "/" ? "/" : baseUrl.replace(/\/$/, "");
