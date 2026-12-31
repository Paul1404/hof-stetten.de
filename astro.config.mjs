import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://hof-stetten.de",
  output: "static",
  integrations: [sitemap({ filter: (url) => !/\/2027\/?$/.test(url) })],
  vite: {
    plugins: [tailwindcss()],
  },
  image: {
    responsiveStyles: true,
  },
});
