import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, isPreview }) => ({
  // build 與 preview 都要用 GitHub Pages 的子路徑；dev server 維持根目錄
  base: command === "build" || isPreview ? "/aaron.wang/" : "/",
  plugins: [react()],
}));
