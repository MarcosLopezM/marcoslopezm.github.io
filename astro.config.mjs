// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import { remarkAlert } from "remark-github-blockquote-alert";

// https://astro.build/config
export default defineConfig({
  site: "https://marcoslopezm.github.io",
  markdown: {
    processor: unified({
      remarkPlugins: [remarkAlert]
    })
  }
});
