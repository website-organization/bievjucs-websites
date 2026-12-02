import { existsSync, readdirSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import typescript from "typescript";

const root = process.cwd();
const directory = resolve(root, "all_websites");
const independent = existsSync(directory)
  ? readdirSync(directory)
      .filter((slug) => existsSync(resolve(directory, slug, "package.json")))
      .map((slug) => resolve(directory, slug))
  : [];
const read = typescript.readConfigFile("tsconfig.json", (path) => typescript.sys.readFile(path));
if (read.error) throw new Error(typescript.flattenDiagnosticMessageText(read.error.messageText, "\n"));
const parsed = typescript.parseJsonConfigFileContent(read.config, typescript.sys, root);
const files = parsed.fileNames.filter(
  (path) =>
    !independent.some((site) => {
      const name = relative(site, path);
      return name !== ".." && !name.startsWith("../") && !isAbsolute(name);
    }),
);
const program = typescript.createProgram(files, parsed.options);
const diagnostics = [...parsed.errors, ...typescript.getPreEmitDiagnostics(program)];
if (diagnostics.length) {
  console.error(
    typescript.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCanonicalFileName: (path) => path,
      getCurrentDirectory: () => root,
      getNewLine: () => "\n",
    }),
  );
  process.exitCode = 1;
}
