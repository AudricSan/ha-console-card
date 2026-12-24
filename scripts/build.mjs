// Builds src/ into the single HACS file dist/ha-console-card.js, stamping the package version.
// Usage: node scripts/build.mjs  (dist/ is not committed: CI and the release workflow build it)
// shared.js comes first; each card is wrapped in its own block, inside one block for the whole bundle,
// so nothing leaks into the page.
// The retro themes' pixel fonts (OFL, see licenses/) are inlined as base64 woff2 where the source has their placeholder:
// no request at run time. They come from the @fontsource packages (devDependencies).
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { splitDist } from "./i18n-split.mjs";
import { sourceOf } from "./bundle.mjs";

const CARDS = ["console-card"];
const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(readFileSync(`${root}package.json`, "utf8"));
const FONTS = {
  __CC_FONT_PS2P__: "press-start-2p/files/press-start-2p-latin-400-normal.woff2",
  __CC_FONT_PS2P_EXT__: "press-start-2p/files/press-start-2p-latin-ext-400-normal.woff2",
  __CC_FONT_PIXELIFY__: "pixelify-sans/files/pixelify-sans-latin-400-normal.woff2",
  __CC_FONT_PIXELIFY_EXT__: "pixelify-sans/files/pixelify-sans-latin-ext-400-normal.woff2",
  __CC_FONT_PIXELIFY_BOLD__: "pixelify-sans/files/pixelify-sans-latin-700-normal.woff2",
};
const font = (file) => readFileSync(`${root}node_modules/@fontsource/${file}`).toString("base64");
const src = (name) => {
  let code = sourceOf(name).replaceAll("__VERSION__", pkg.version);
  for (const [key, file] of Object.entries(FONTS)) if (code.includes(key)) code = code.replaceAll(key, font(file));
  const left = code.match(/__CC_FONT_w+__/);
  if (left) throw new Error(`${name}: ${left[0]} has no font file`);
  return code;
};

const out = [
  `/*! ha-console-card v${pkg.version} — https://github.com/juju35/ha-console-card */`,
  "{",
  src("shared"),
  ...CARDS.map((c) => `// ── ${c} ──\n{\n${src(c)}}\n`),
  "}",
  "",
].join("\n");

mkdirSync(`${root}dist`, { recursive: true });
writeFileSync(`${root}dist/ha-console-card.js`, out);
console.log(`Built dist/ha-console-card.js (${(out.length / 1024).toFixed(1)} KB, ${CARDS.length} cards)`);

// Translations: English stays in the bundle, each other language goes to dist/ha-console-card.i18n.<lang>.js,
// fetched when a card needs it (scripts/i18n-split.mjs).
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) splitDist(`${root}dist`, "ha-console-card.js", { version: pkg.version });
