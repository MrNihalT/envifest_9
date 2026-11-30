import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  publicDir: "public/envi9",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  build: { rollupOptions: { input: { festival: path.resolve(__dirname, "index.html"), arcade: path.resolve(__dirname, "arcade/index.html") } } },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
