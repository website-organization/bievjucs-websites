import type { Plugin } from "vite";

export function svgMedia(): Plugin {
  return {
    name: "compressed-svg-media",
    enforce: "pre",
    load(id) {
      const [path, query = ""] = id.split("?");
      if (path.toLowerCase().endsWith(".svgz") && new URLSearchParams(query).has("inline")) {
        throw new Error(`${path}: Komprimierte SVG-Dateien müssen als eigenständige Medien geladen werden`);
      }
      return null;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const address = new URL(request.url ?? "/", "http://localhost");
        const module = ["import", "url", "raw"].some((name) => address.searchParams.has(name));
        if (address.pathname.toLowerCase().endsWith(".svgz") && !module) {
          response.setHeader("Content-Encoding", "gzip");
          response.setHeader("Content-Type", "image/svg+xml");
        }
        next();
      });
    },
  };
}
