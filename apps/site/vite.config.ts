import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  envDir: "../../", // single .env at repo root
  build: { rolldownOptions: { input: ["index.html", "404.html"] } }, // static hosts serve /404.html for unknown paths
});
