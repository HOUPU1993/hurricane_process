// Rebuilds every figure and writes it into index.html between its markers:
//   <!-- fig:phases --> ... <!-- /fig:phases -->
// Text outside the markers is never touched, so edit index.html freely.
// Usage: node build.mjs
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PAGE = join(HERE, "index.html");

let html = readFileSync(PAGE, "utf8");
const files = readdirSync(join(HERE, "figures")).filter((f) => /^fig-.+\.mjs$/.test(f)).sort();

for (const file of files) {
  const name = file.replace(/^fig-|\.mjs$/g, "");
  const open = `<!-- fig:${name} -->`;
  const close = `<!-- /fig:${name} -->`;
  const a = html.indexOf(open);
  const b = html.indexOf(close);
  if (a < 0 || b < 0) {
    console.log(`skip  ${name} (no markers in index.html)`);
    continue;
  }
  const { default: build } = await import(pathToFileURL(join(HERE, "figures", file)).href);
  html = html.slice(0, a + open.length) + "\n" + build() + "\n" + html.slice(b);
  console.log(`built ${name}`);
}

writeFileSync(PAGE, html);
console.log("wrote index.html");
