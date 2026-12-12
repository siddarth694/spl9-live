import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => ({

  base: mode === "github" ? "/spl9-live/" : "/",

  plugins: [
    react(),
    tailwindcss()
  ],

  server: {
    host: "localhost",
    port: 5174,
    strictPort: true
  }

}));