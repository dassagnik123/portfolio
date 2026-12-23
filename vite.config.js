import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/*
  The case study and AI Playground pages build themselves in a module script. Vite drops
  blocking="render" when it bundles that script, so put it back: the first paint, which the page
  transition reveals, must have the content.
*/
const BUILT_BY_SCRIPT = ["case-study.html", "playground.html"];
const pagesBlockRender = {
  name: "pages-block-render",
  transformIndexHtml: {
    order: "post",
    handler: (html, { filename }) =>
      BUILT_BY_SCRIPT.some((page) => filename.endsWith(page))
        ? html.replace(/<script type="module"(?![^>]*blocking=)/, '<script type="module" blocking="render"')
        : html,
  },
};

export default defineConfig({
  plugins: [react(), pagesBlockRender],
  build: {
    rollupOptions: {
      // The home page, and the pages it links to.
      input: {
        main: "index.html",
        caseStudy: "case-study.html",
        playground: "playground.html",
      },
    },
  },
});
