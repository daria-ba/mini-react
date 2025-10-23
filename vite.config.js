import { defineConfig } from "vite";

export default defineConfig({
  esbuild: {
    jsxFactory: "h", // во что разворачивать <div />
    jsxFragment: "Fragment", // во что разворачивать фрагменты <>...</>
  },
  server: { port: 5173, open: true },
  build: { target: "esnext" },
});
