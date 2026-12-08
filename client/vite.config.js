import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// In development Vite serves the React app on :5173 and forwards /api to the Node server.
// Settings come from the repo-root .env (see .env.example) or the environment.
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, "..", ""), ...process.env };
  const API = env.VITE_API_PROXY || "http://127.0.0.1:3001";
  return {
    plugins: [react()],
    envDir: "..",
    server: { port: 5173, strictPort: true, proxy: { "/api": API } },
    preview: { port: 4173, proxy: { "/api": API } },
    build: { outDir: "dist", emptyOutDir: true }
  };
});
