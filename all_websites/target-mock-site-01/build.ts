import { build } from "vite";

await build({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        start: "index.html",
        leistungen: "pages/page-2.html",
        kontakt: "pages/page-3.html",
        impressum: "pages/page-4.html",
      },
    },
  },
});
