import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
  id: "/",
  name: "Field Scout PWA",
  short_name: "Field Scout",
  description: "Aplikacja terenowa do zapisu punktów GPS i notatek offline",
  theme_color: "#42b883",
  background_color: "#ffffff",
  display: "standalone",
  start_url: "/",
  scope: "/",
  icons: [
    {
      src: "/pwa-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any"
    },
    {
      src: "/pwa-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any"
    },
    {
      src: "/pwa-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable"
    }
  ]
},
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"]
      },
      devOptions: {
        enabled: false
      }
    })
  ]
})