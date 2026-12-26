import { defineConfig } from "astro/config";

const isVercel = process.env.VERCEL === "1";

export default defineConfig({
  site: isVercel ? "https://athar-chats.vercel.app" : "https://atr7a.github.io",
  base: isVercel ? "/" : "/ai-chats-archive",
  output: "static",
  build: { assets: "_assets" },
  trailingSlash: "always",
});
