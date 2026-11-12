import { build } from "vite";

await build({
  build: {
    rollupOptions: {
      input: ["index.html", "pages/page-2.html", "pages/page-3.html", "pages/page-4.html"],
    },
  },
});
