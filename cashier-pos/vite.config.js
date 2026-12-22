
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const BACKEND_URL =
  "https://highly-yeah-aerospace-mailed.trycloudflare.com";

export default defineConfig({
  plugins: [react()],

  server: {
    host: "0.0.0.0",
    port: 5177,

    proxy: {
      "/auth": {
        target: BACKEND_URL,
        changeOrigin: true,
        secure: true,
      },

      "/api": {
        target: BACKEND_URL,
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
