import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Listen on this Mac only. Other devices come in through Tailscale Serve on the
  // Mac's https address (https://<mac>.ts.net:5174), which passes its own host name.
  server: {
    port: 5174,
    host: "127.0.0.1",
    allowedHosts: [".ts.net"],
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8010",
        changeOrigin: true,
      },
    },
  },
  preview: { port: 5174, host: "127.0.0.1", allowedHosts: [".ts.net"] },
});
