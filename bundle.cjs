const fs = require("node:fs");
const { outputFiles } = require("esbuild").buildSync({
  stdin: {
    contents: "import { RE2JS } from 're2js'; globalThis.RE2JS=RE2JS;",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "iife",
  charset: "utf8",
  target: "es2022",
});
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/re2.js", outputFiles[0].text);
fs.writeFileSync(
  "dist/engine.js",
  outputFiles[0].text + "\n" + fs.readFileSync("src/common.js", "utf8"),
);
