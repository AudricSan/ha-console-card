// ── Themes ───────────────────────────────────────────────────────────────────
// The card's retro looks (the option `theme`, see CC_THEMES): `rpg`, a monochrome handheld RPG (double borders, titles
// set in the border, segment bars); `window`, cream and yellow desktop windows; `pop`, colourful pixel pop (windows with
// a coloured title bar, relief buttons, comic bubbles); `parchment`, parchment panels with relief brown buttons. Every
// theme dresses the whole card (banner, blocks, tiles, buttons, tags, fields, collection and mini card): the look hangs
// on a `theme-<name>` class on the card's root, driven by variables (--k-*), the markup differing only where CSS cannot
// (the pixel room, the title bars, the segment bars). The pixel fonts are put in the page once (ccPixelFonts).
import { CC_ACTIVE } from "./core.js";
import { CC_RETRO } from "./banner.js";

// A pixel: a rectangle of the low-resolution grid.
const px = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

// The shape and the colours of a console in pixels, by family: a cartridge console, a disc console, a handheld (its size
// in pixels of the grid) or the Switch. Retro consoles keep their illustration's colours.
export const ccPixelFamily = (platform, model) => {
  if (platform === "retro") {
    const spec = CC_RETRO[model] || CC_RETRO.other;
    if (typeof spec[0] !== "number") return { shape: spec[0], body: spec[1], deck: spec[2], trim: spec[3] };
    const [w, h, body, trim] = spec;
    return { shape: "hand", w: Math.max(6, Math.round(w / 2.5)), h: Math.max(6, Math.round(h / 2.5)), body, deck: "#2c2f3a", trim };
  }
  if (platform === "switch") return { shape: "switch" };
  if (platform === "xbox") return { shape: "disc", body: "#1b1d22", deck: "#0c0d10", trim: "#2ea043" };
  return model === "ps4" ? { shape: "disc", body: "#2a2e38", deck: "#14151a", trim: "#2f6fe0" } : { shape: "disc", body: "#eceff4", deck: "#2a2e38", trim: "#2f6fe0" };
};

// The console, its bottom left corner at (0, 0) and its top above: [width, pixels].
export const ccPixelConsole = (f, on, acc) => {
  const led = on ? acc : "#6b6f7a";
  if (f.shape === "cart") return [18, px(4, -10, 8, 3, f.trim) + px(5, -9, 6, 1, "#ece9f4") + px(0, -7, 18, 7, f.body) + px(0, -7, 18, 1, f.deck) + px(0, -1, 18, 1, "#000", ' fill-opacity=".3"') + px(2, -5, 1, 1, led) + px(5, -4, 3, 1, f.deck) + px(9, -4, 3, 1, f.deck) + px(14, -5, 2, 2, f.trim)];
  if (f.shape === "disc") return [18, px(5, -9, 8, 1, f.deck) + px(3, -8, 12, 2, f.deck) + px(8, -8, 2, 1, f.trim) + px(0, -6, 18, 6, f.body) + px(0, -6, 18, 1, f.deck) + px(0, -1, 18, 1, "#000", ' fill-opacity=".3"') + px(2, -4, 1, 1, led) + px(8, -3, 7, 1, f.deck) + px(15, -4, 2, 1, f.trim)];
  if (f.shape === "switch") return [16, px(0, -9, 16, 9, "#2a2c33") + px(0, -9, 3, 9, "#e9474d") + px(13, -9, 3, 9, "#2e9be6") + px(3, -9, 10, 9, "#24262c") + px(4, -8, 8, 7, on ? acc : "#0b0e16")];
  // A handheld: the screen above (portrait) or in the middle (landscape), the cross and the buttons beside or below it.
  const { w, h } = f;
  const wide = w > h;
  const [sw, sh] = wide ? [Math.round(w * 0.5), h - 2] : [w - 2, Math.round(h * 0.5)];
  const [sx, sy] = wide ? [Math.round(w * 0.25), -h + 1] : [1, -h + 1];
  const [cx, cy] = wide ? [1, -Math.round(h / 2)] : [1, -h + sh + 2];
  const [bx, by] = wide ? [w - 3, -Math.round(h / 2)] : [w - 3, -h + sh + 2];
  return [w, px(1, -h - 1, w - 2, 1, f.body) + px(0, -h, w, h, f.body) + px(sx, sy, sw, sh, f.deck) + px(sx + 1, sy + 1, sw - 2, sh - 2, on ? acc : "#0b0e16") + px(cx, cy + 1, 3, 1, f.trim) + px(cx + 1, cy, 1, 3, f.trim) + px(bx, by, 1, 1, f.trim) + px(bx + 1, by + 2, 1, 1, f.trim)];
};

// The TV's picture, 30 × 16 pixels at (x, y): a platformer scene while it plays (its hero runs in 8 frames), the home
// screen's tiles online, a dark screen otherwise.
export const ccPixelScreen = ({ state, acc, animate, x, y }) => {
  if (state === "playing") {
    const hero = px(0, 0, 3, 1, "#e03a3a") + px(0, 1, 3, 1, "#f2c79a") + px(0, 2, 3, 2, "#2a4fd0");
    return (
      px(x, y, 30, 11, "#3f5fd0") + px(x + 25, y + 1, 3, 3, "#ffd84a") + px(x + 4, y + 2, 5, 1, "#fff") + px(x + 5, y + 1, 3, 1, "#fff") + px(x + 17, y + 3, 4, 1, "#fff") +
      px(x + 12, y + 5, 6, 2, "#c8572b") + px(x, y + 11, 30, 5, "#2e8b3c") + px(x, y + 11, 30, 1, "#69d36a") +
      `<g transform="translate(${x + 2} ${y + 8})"><g${animate ? ' class="px-hero"' : ""}>${hero}</g></g>`
    );
  }
  if (state === "online") return px(x, y, 30, 16, acc) + px(x, y, 30, 16, "#000", ' fill-opacity=".35"') + [0, 1, 2, 3].map((k) => px(x + 2 + k * 7, y + 8, 6, 4, "#fff", ` fill-opacity="${k ? 0.25 : 0.7}"`)).join("") + px(x + 2, y + 3, 9, 1, "#fff", ' fill-opacity=".6"');
  return px(x, y, 30, 16, "#0b0d12") + px(x + 2, y + 1, 4, 1, "#fff", ' fill-opacity=".1"') + px(x + 2, y + 2, 2, 1, "#fff", ' fill-opacity=".1"');
};

// The room's colours by theme: every colour of the drawing goes to the shade of the same brightness in the theme's ramp
// (dark to light); `pop` keeps the drawing's own colours.
export const CC_TONES = {
  rpg: ["#0a0a0a", "#4a4a4a", "#9a9a9a", "#e4e4e4"],
  window: ["#33281a", "#8a5a1c", "#d9921e", "#f6b92b", "#f4e7c3", "#fffaf0"],
  parchment: ["#2b1a0e", "#6b4423", "#a8743f", "#d4a868", "#ecd9aa", "#f7ead0"],
};

// A drawing's #rrggbb colours put into a ramp, by their brightness.
export const ccPixelTone = (svg, ramp) =>
  svg.replace(/#([0-9a-f]{6})\b/gi, (_, hex) => {
    const n = Number.parseInt(hex, 16);
    const l = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
    return ramp[Math.min(ramp.length - 1, Math.floor(l * ramp.length))];
  });

// The pixel room, on an 80 × 32 grid (the banner's 200 × 80 at 2.5 px a pixel): a CRT on its stand, a console of its
// family beside it, a wooden floor, in the theme's colours. `dx` (px of the banner) steps the scene aside for the mini
// card's zoom button.
export const ccPixelRoom = ({ state, model, platform, animate, theme, dx = 0 }) => {
  const acc = { playstation: "#2f6fe0", xbox: "#2ea043", switch: "#e5383b", retro: "#7c5cc4" }[platform] || "#2f6fe0";
  const s = Math.round(dx / 2.5);
  const lit = CC_ACTIVE.includes(state);
  const tx = 22 - s;
  const [w, body] = ccPixelConsole(ccPixelFamily(platform, model), lit, acc);
  const left = 78 - s - w;
  const tv =
    px(tx + 1, 3, 34, 21, "#4a4170") + px(tx, 4, 36, 19, "#4a4170") + px(tx + 2, 4, 32, 19, "#17132a") + ccPixelScreen({ state, acc, animate, x: tx + 3, y: 5 }) +
    px(tx + 27, 22, 4, 1, lit ? acc : "#6b6f7a") + px(tx + 12, 24, 12, 2, "#201a38");
  const floor = px(0, 26, 80, 6, "#8a5a3c") + px(0, 26, 80, 1, "#b98458") + px(0, 31, 80, 1, "#5e3b27") + px(6, 28, 9, 1, "#7a4e33") + px(30, 29, 11, 1, "#7a4e33") + px(55, 28, 8, 1, "#7a4e33");
  const svg = `<g shape-rendering="crispEdges">${floor}${tv}${px(left, 26, w, 1, "#000", ' fill-opacity=".35"')}<g transform="translate(${left} 26)">${body}</g></g>`;
  return CC_TONES[theme] ? ccPixelTone(svg, CC_TONES[theme]) : svg;
};

// The pixel fonts (OFL, licenses/), inlined as base64 woff2 by scripts/build.mjs: Press Start 2P (thick capitals) for rpg
// and pop, Pixelify Sans (fine, upper and lower case, with a bold) for window and parchment. @font-face does not work in a
// shadow root: one <style id="cc-pixel-fonts"> goes into the page, once, for the first card that wears a retro theme.
// The Latin and Latin Extended ranges only: Cyrillic, Greek and the like fall back on the monospace stack.
const CC_LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const CC_LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";
const ccFace = (family, weight, data, range) => `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format("woff2");unicode-range:${range}}`;

export const ccPixelFonts = () => {
  if (document.getElementById("cc-pixel-fonts")) return;
  const style = document.createElement("style");
  style.id = "cc-pixel-fonts";
  style.textContent = [
    ccFace("CC Press Start 2P", 400, "__CC_FONT_PS2P__", CC_LATIN),
    ccFace("CC Press Start 2P", 400, "__CC_FONT_PS2P_EXT__", CC_LATIN_EXT),
    ccFace("CC Pixelify Sans", 400, "__CC_FONT_PIXELIFY__", CC_LATIN),
    ccFace("CC Pixelify Sans", 400, "__CC_FONT_PIXELIFY_EXT__", CC_LATIN_EXT),
    ccFace("CC Pixelify Sans", 700, "__CC_FONT_PIXELIFY_BOLD__", CC_LATIN),
  ].join("");
  document.head.appendChild(style);
};

// The families: the pixel stack falls back on the monospace stack (Cyrillic, Greek, CJK…).
const CC_MONO = 'ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, "Courier New", monospace';
const CC_T = 'ha-card[class*="theme-"]';
// A stepped arrow pointing right: the cursor of the selected game.
const CC_ARROW = "polygon(0 0, 34% 0, 34% 20%, 67% 20%, 67% 40%, 100% 40%, 100% 60%, 67% 60%, 67% 80%, 34% 80%, 34% 100%, 0 100%)";
// Four 10 px squares: the raised corners of an rpg panel; four 4 px studs: the ornaments of a parchment panel or button.
const CC_CORNERS = ["0 0", "100% 0", "0 100%", "100% 100%"].map((at) => `linear-gradient(var(--k-line), var(--k-line)) ${at} / 10px 10px no-repeat`).join(", ");
const CC_STUDS = ["left 3px top 3px", "right 3px top 3px", "left 3px bottom 3px", "right 3px bottom 3px"].map((at) => `linear-gradient(var(--k-stud), var(--k-stud)) ${at} / 4px 4px no-repeat`).join(", ");

export const CC_THEME_STYLES = `
    /* Themes (rpg, window, pop, parchment). Each one sets its variables on the card's root; the rules below are shared and
       prefixed by the root's theme class, so the default look is untouched. Sizes: --k-sm (labels), --k-md (text and
       buttons), --k-lg (values and titles), on the pixel fonts' own grids. */
    ha-card.theme-rpg { --k-font: "CC Press Start 2P", ${CC_MONO}; --k-sm: 8px; --k-md: 8px; --k-lg: 12px; --k-xl: 16px; --k-lh: 1.7; --k-ls: 0; --k-tt: uppercase; --k-bw: 2px; --k-bh: 20px;
      --k-bg: #d2d2d2; --k-panel: #f7f7f7; --k-wall: #e6e6e6; --k-ink: #0a0a0a; --k-sub: #474747; --k-line: #0a0a0a; --k-track: #bcbcbc; --k-fill: #0a0a0a;
      --k-btn: #e0e0e0; --k-btn-ink: #0a0a0a; --k-btn-hi: #fff; --k-btn-lo: #8a8a8a; --k-prim: #0a0a0a; --k-prim-ink: #f7f7f7; --k-on: #0a0a0a; --k-on-ink: #f7f7f7;
      --k-bar: var(--k-panel); --k-bar-ink: var(--k-ink); --c: var(--k-ink); --k-corners: ${CC_CORNERS};
      --k-frame: inset 0 0 0 2px var(--k-panel), inset 0 0 0 4px var(--k-line); --sf-hi: var(--k-line); --sf-lo: var(--k-line); --ss: 0%; }
    ha-card.theme-rpg.dk { --k-bg: #3a3a3a; --k-panel: #000; --k-wall: #111; --k-ink: #f2f2f2; --k-sub: #c4c4c4; --k-line: #f2f2f2; --k-track: #4a4a4a; --k-fill: #f2f2f2;
      --k-btn: #262626; --k-btn-ink: #f2f2f2; --k-btn-hi: #6a6a6a; --k-btn-lo: #000; --k-prim: #f2f2f2; --k-prim-ink: #000; --k-on: #f2f2f2; --k-on-ink: #000; }
    ha-card.theme-window { --k-font: "CC Pixelify Sans", ${CC_MONO}; --k-sm: 13px; --k-md: 15px; --k-lg: 19px; --k-xl: 22px; --k-lh: 1.25; --k-ls: .02em; --k-tt: none; --k-bw: 2px; --k-bh: 24px;
      --k-bg: #fffaf0; --k-panel: #f4e7c3; --k-wall: #fbf3dc; --k-ink: #33281a; --k-sub: #5a4830; --k-line: #33281a; --k-track: #e4d4a4; --k-fill: #f2b01e;
      --k-btn: #f9d675; --k-btn-ink: #33281a; --k-btn-hi: #fde9a6; --k-btn-lo: #c98a12; --k-prim: #f2b01e; --k-prim-ink: #33281a; --k-on: #f2b01e; --k-on-ink: #33281a;
      --k-bar: #f2b01e; --k-bar-ink: #33281a; --k-frame: 3px 3px 0 var(--k-line); }
    ha-card.theme-pop { --k-font: "CC Press Start 2P", ${CC_MONO}; --k-sm: 8px; --k-md: 8px; --k-lg: 12px; --k-xl: 16px; --k-lh: 1.7; --k-ls: 0; --k-tt: uppercase; --k-bw: 3px; --k-bh: 24px;
      --k-bg: #cfe5f5; --k-panel: #fff; --k-wall: #e3f1fb; --k-ink: #14161f; --k-sub: #3b4150; --k-line: #14161f; --k-track: #dde3ec; --k-fill: #2fbf71;
      --k-btn: #e4e8ef; --k-btn-ink: #14161f; --k-btn-hi: #fff; --k-btn-lo: #8c95a6; --k-prim: #2f6fe0; --k-prim-ink: #fff; --k-on: #7fe0a4; --k-on-ink: #14161f;
      --k-bar: #2f6fe0; --k-bar-ink: #fff; --k-frame: 4px 4px 0 var(--k-line); --sf-hi: #2f6fe0; --sf-lo: #1f4fa8; --ss: 66%; }
    ha-card.theme-parchment { --k-font: "CC Pixelify Sans", ${CC_MONO}; --k-sm: 13px; --k-md: 15px; --k-lg: 19px; --k-xl: 22px; --k-lh: 1.25; --k-ls: .02em; --k-tt: none; --k-bw: 2px; --k-bh: 24px;
      --k-bg: #d6b583; --k-panel: #f4e2b8; --k-wall: #ecd9aa; --k-ink: #3b2412; --k-sub: #5e4026; --k-line: #5a3a1e; --k-track: #e2c993; --k-fill: #a9622b; --k-stud: #9c5a24;
      --k-btn: #efc488; --k-btn-ink: #3b2412; --k-btn-hi: #f8dcae; --k-btn-lo: #c08b52; --k-prim: #e2a35d; --k-prim-ink: #3b2412; --k-on: #cf8b46; --k-on-ink: #2b1a0e;
      --k-bar: transparent; --k-bar-ink: #3b2412; --k-corners: ${CC_STUDS}; --k-frame: inset 0 0 0 2px #fbefd0, 0 3px 0 #8c5c32; --sf-hi: #b07a46; --sf-lo: #7a4b28; --ss: 45%; }

    /* The card: the theme's font and colours, square. The variables Home Assistant's own texts read follow the palette. */
    ${CC_T} { font-family: var(--k-font); line-height: var(--k-lh); letter-spacing: var(--k-ls); text-rendering: optimizeSpeed; -webkit-font-smoothing: none; -moz-osx-font-smoothing: auto;
      border: var(--k-bw) solid var(--k-line); border-radius: 0; box-shadow: none; background: var(--k-bg); color: var(--k-ink);
      --primary-text-color: var(--k-ink); --secondary-text-color: var(--k-sub); --secondary-background-color: var(--k-panel); --divider-color: var(--k-line); --primary-color: var(--k-ink);
      --rc-idle: var(--k-sub); --cc-track: var(--k-track); }
    ${CC_T}, ${CC_T} * { text-transform: var(--k-tt); }
    ${CC_T} :is(.nl, .xl, .xs, .colc, .gt, .bpill, .pill, .pv, .subt, .tg small, .xv small, .stn, .cge, .wl, .cgn, .st) { font-size: var(--k-sm); font-weight: 400; letter-spacing: var(--k-ls); }
    ${CC_T} :is(.ns, .cgt, .pb, .gb, .chip, .stb, .cadd input, .cgq, .coln, .none, .r, .cgh) { font-size: var(--k-md); font-weight: 400; letter-spacing: var(--k-ls); }
    ${CC_T} :is(.title, .nn, .xv, .stv, .tg b) { font-size: var(--k-lg); font-weight: 400; line-height: 1.35; }
    ${CC_T} .title, ${CC_T} .nn, ${CC_T} .cgt { text-overflow: ellipsis; }
    ${CC_T} .banner .title { font-size: var(--k-lg); }
    ${CC_T}.theme-window .banner .title, ${CC_T}.theme-parchment .banner .title { font-size: var(--k-lg); line-height: 1.15; font-weight: 700; }
    ${CC_T} .banner .trow { flex-wrap: wrap; row-gap: 6px; }
    ${CC_T} .banner .tt .title { white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: normal; word-break: keep-all; flex: 1 1 100%; min-width: 0; }
    ${CC_T} .sw .nn { font-size: var(--k-lg); }
    ${CC_T}.theme-window :is(.title, .nn, .xv, .stv, .tg b) { font-weight: 700; }

    /* The blocks: a frame (a double border, a hard shadow, a bevel) around the banner, the game on screen, the tiles, the
       trophies and the collection. */
    ${CC_T} > .head, ${CC_T} :is(.banner, .np, .xt, .tro, .col, .none) { box-sizing: border-box; position: relative; border: var(--k-bw) solid var(--k-line); border-radius: 0; background: var(--k-corners, none), var(--k-panel);
      background-origin: border-box; box-shadow: var(--k-frame); color: var(--k-ink); }
    ${CC_T} > .head { padding: 8px 10px; margin-bottom: 4px; }
    ${CC_T} .grid { gap: 14px 12px; margin-top: 14px; }
    ${CC_T} .tro { margin-top: 14px; padding: 10px 0; }
    ${CC_T} .tg + .tg { border-left: 2px dotted var(--k-line); }
    ${CC_T} .tg svg { width: 14px; height: 14px; }
    ${CC_T} .none { padding: 10px; margin-top: 14px; }
    ${CC_T} .ctl { gap: 12px; margin-top: 14px; }

    /* The title bars: the label of the block and a decorative × (not a button). rpg sets the title in the border, parchment
       underlines it. */
    ${CC_T} :is(.wbar, .xh, .colh) { display: flex; align-items: center; gap: 6px; min-height: var(--k-bh); box-sizing: border-box; padding: 0 6px; margin: 0; background: var(--k-bar); color: var(--k-bar-ink);
      border-bottom: var(--k-bw) solid var(--k-line); }
    ${CC_T} :is(.wbar, .xh, .colh) :is(.nl, .xl) { flex: 1 1 auto; min-width: 0; color: var(--k-bar-ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ${CC_T} .colh .nl { flex: 0 1 auto; }
    ${CC_T} .colh .colc { margin-left: auto; color: var(--k-bar-ink); }
    ${CC_T} .xh svg { flex: none; width: 13px; height: 13px; color: var(--k-bar-ink); }
    ${CC_T} .wx { flex: none; display: grid; place-items: center; width: 14px; height: 14px; margin-left: auto; box-sizing: border-box; border: 2px solid var(--k-line); background: var(--k-panel); color: var(--k-line);
      font-size: var(--k-sm); line-height: 1; padding-bottom: 1px; }
    ${CC_T} .colh .colc + .wx { margin-left: 4px; }
    ${CC_T}.theme-window .wx, ${CC_T}.theme-pop .wx { background: #fff; }
    ${CC_T}.theme-rpg .wx, ${CC_T}.theme-parchment .wx { display: none; }
    /* The banner is a window too: the bar on top (the console's model), the room below, no floor strip. */
    ${CC_T} .banner { margin: 0; height: calc(var(--k-bh) + 80px); background: var(--k-wall); --bt: var(--k-ink); --bs: var(--k-sub); --ic: var(--k-ink); }
    ${CC_T} .banner .wbar { position: absolute; z-index: 2; top: 0; left: 0; right: 0; }
    ${CC_T} .banner .head { margin-top: var(--k-bh); height: 80px; padding-left: 12px; }
    ${CC_T} .banner .room { bottom: 0; image-rendering: pixelated; }
    ${CC_T} .banner .ground { height: 0; background: none; box-shadow: none; }
    ${CC_T} .banner .subt { display: none; }
    ${CC_T} .banner.noscene { height: auto; padding-bottom: 10px; }
    ${CC_T} .banner.noscene .head { height: auto; min-height: 44px; padding: 8px 40px 0 12px; }
    ${CC_T} .banner .rs { margin-top: 6px; }
    ${CC_T} .banner .zoom { top: calc(var(--k-bh) + 4px); right: 6px; border-radius: 0; border: 2px solid var(--k-line); background: var(--k-btn); color: var(--k-btn-ink); box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
    ${CC_T} .banner .zoom:hover { background: var(--k-btn-hi); color: var(--k-btn-ink); }
    ${CC_T} .badge { border-radius: 0; border: var(--k-bw) solid var(--k-line); background: var(--k-panel); color: var(--k-ink); box-sizing: border-box; }
    ${CC_T} .banner .badge { background: var(--k-panel); box-shadow: none; color: var(--k-ink); }
    ${CC_T} .mini .badge { width: 36px; height: 36px; }
    ${CC_T} .banner .title { color: var(--k-ink); text-shadow: none; }
    ${CC_T} .trow { gap: 10px; }

    /* The status: a square label with its dot. */
    ${CC_T} :is(.bpill, .pill) { border-radius: 0; border: 2px solid var(--k-line); background: var(--k-panel); color: var(--k-ink); padding: 1px 6px; line-height: 1.5; box-shadow: none; }
    ${CC_T} .bdot { width: 8px; height: 8px; border-radius: 0; background: var(--c); }
    ${CC_T}.lvl-playing .bdot { animation: px-blink 1s steps(1, end) infinite; }
    ${CC_T}.theme-rpg .bdot { background: var(--k-ink); }
    ${CC_T}.theme-window :is(.bpill, .pill) { background: #f2b01e; }
    ${CC_T}.theme-parchment :is(.bpill, .pill) { background: var(--k-btn); box-shadow: inset 0 -2px 0 var(--k-btn-lo); }
    ${CC_T}.theme-pop :is(.bpill, .pill) { position: relative; overflow: visible; border-radius: 10px; border-width: 3px; padding: 2px 8px; }
    ${CC_T}.theme-pop :is(.bpill, .pill)::after { content: ""; position: absolute; left: 8px; bottom: -9px; width: 8px; height: 8px; background: var(--k-line); clip-path: polygon(0 0, 100% 0, 0 100%); }
    ${CC_T}.theme-pop.lvl-playing .bpt::after, ${CC_T}.theme-pop.lvl-playing .pt::after { content: "!"; }
    ${CC_T}.theme-pop .bdot { border-radius: 50%; }
    ${CC_T} .bpt { overflow: hidden; text-overflow: ellipsis; }

    /* The game on screen. */
    ${CC_T} .np { margin-top: 14px; padding: 0 10px 10px; flex-wrap: wrap; gap: 10px 12px; cursor: pointer; }
    ${CC_T} .np .wbar { flex: 1 0 calc(100% + 20px); margin: 0 -10px; }
    ${CC_T} .np.stp { padding: 10px 12px 12px; }
    ${CC_T} .np.stp .nl { color: var(--k-ink); }
    ${CC_T} .cv { border-radius: 0; border: var(--k-bw) solid var(--k-line); box-shadow: none; background: var(--k-panel); box-sizing: border-box; }
    ${CC_T} .cv.art { color: var(--k-ink); background: var(--k-track); }
    ${CC_T}.theme-rpg img.cv { filter: grayscale(1) contrast(1.15); image-rendering: pixelated; }
    ${CC_T} .nt { gap: 4px; }
    ${CC_T} .ns { color: var(--k-sub); }
    ${CC_T} .nn { -webkit-line-clamp: 2; }
    ${CC_T} .pr { gap: 8px; margin-top: 6px; }
    ${CC_T} .pv { color: var(--k-ink); }
    ${CC_T} .ring circle { stroke-linecap: butt; }
    /* The bars: segments (the tiles' ten, and the game's progress). */
    ${CC_T} .pbar { height: 14px; box-sizing: border-box; padding: 2px; border-radius: 0; border: var(--k-bw) solid var(--k-line); background: repeating-linear-gradient(90deg, var(--k-track) 0 6px, transparent 6px 8px) content-box, var(--k-panel); }
    ${CC_T} .pbar span { border-radius: 0; background: repeating-linear-gradient(90deg, var(--k-fill) 0 6px, transparent 6px 8px); }
    ${CC_T} .seg { display: flex; gap: 2px; height: 16px; box-sizing: border-box; padding: 2px; border: var(--k-bw) solid var(--k-line); background: var(--k-panel); }
    ${CC_T} .seg i { flex: 1; background: var(--k-track); }
    ${CC_T} .seg i.on { background: var(--k-fill); }

    /* The tiles. */
    ${CC_T} .xt { padding: 0 0 9px; gap: 7px; }
    ${CC_T} .xt > :not(.xh) { margin: 0 8px; }
    ${CC_T} .xv { overflow-wrap: anywhere; color: var(--k-ink); }
    ${CC_T} .xv small, ${CC_T} .xs { color: var(--k-sub); }
    ${CC_T} .xt.good .xv, ${CC_T} .xt.bad .xv { color: var(--k-ink); }

    /* The buttons: relief (window, pop, parchment) or engraved (rpg); the power button is the main one. */
    ${CC_T} :is(.pb, .gb, .chip, .stb, .stn, .ib) { box-sizing: border-box; border-radius: 0; border: var(--k-bw) solid var(--k-line); background: var(--k-btn); color: var(--k-btn-ink);
      box-shadow: inset 2px 2px 0 var(--k-btn-hi), inset -2px -2px 0 var(--k-btn-lo); }
    ${CC_T} :is(.pb, .gb, .chip) { min-height: 36px; padding: 0 12px; gap: 8px; }
    ${CC_T} .stn { padding: 4px 8px; text-decoration: none; margin-top: 0; }
    ${CC_T} .ib { width: 28px; height: 28px; }
    ${CC_T} :is(.pb, .gb, .chip, .stb, .stn, .ib):hover { background: var(--k-btn-hi); color: var(--k-btn-ink); border-color: var(--k-line); }
    ${CC_T} :is(.pb, .gb, .chip, .stb, .stn, .ib):active { box-shadow: inset 2px 2px 0 var(--k-btn-lo), inset -2px -2px 0 var(--k-btn-hi); transform: translate(1px, 1px); }
    ${CC_T} .pb { background: var(--k-prim); color: var(--k-prim-ink); border-color: var(--k-line); }
    ${CC_T} .pb:hover { background: var(--k-prim); filter: brightness(1.12); color: var(--k-prim-ink); }
    ${CC_T} .pb svg, ${CC_T} .gb svg, ${CC_T} .gb[aria-pressed="true"] svg { color: currentColor; }
    ${CC_T} .gb[aria-pressed="true"], ${CC_T} .col .chip[aria-pressed="true"], ${CC_T} .col .chip[aria-pressed="true"]:hover { background: var(--k-on); color: var(--k-on-ink); border-color: var(--k-line); }
    ${CC_T} .col .chip { min-height: 28px; padding: 0 9px; border-radius: 0; }
    ${CC_T} .col .gb { min-height: 34px; padding: 0 10px; }
    ${CC_T} .stb[aria-disabled="true"] { opacity: .45; }
    ${CC_T}.theme-rpg :is(.pb, .gb, .chip, .stb, .stn, .ib) { box-shadow: inset 2px 2px 0 var(--k-btn-lo), inset -2px -2px 0 var(--k-btn-hi); }
    ${CC_T}.theme-rpg :is(.pb, .gb, .chip, .stb, .stn, .ib):active { box-shadow: inset 2px 2px 0 var(--k-btn-hi), inset -2px -2px 0 var(--k-btn-lo); }
    ${CC_T}.theme-rpg .pb { box-shadow: inset 0 0 0 2px var(--k-prim), inset 0 0 0 4px var(--k-prim-ink); }
    ${CC_T}.theme-parchment :is(.pb, .gb, .chip, .stb) { background: var(--k-corners, none), var(--k-btn); background-origin: border-box; box-shadow: inset 0 -3px 0 var(--k-btn-lo), inset 0 2px 0 var(--k-btn-hi); --k-stud: #a9622b; }
    ${CC_T}.theme-parchment :is(.pb, .gb, .chip, .stb):active { box-shadow: inset 0 3px 0 var(--k-btn-lo); }
    ${CC_T}.theme-parchment .pb { background: var(--k-corners, none), var(--k-prim); background-origin: border-box; }
    ${CC_T}.theme-pop :is(.pb, .gb, .chip, .stb) { border-width: 3px; }
    ${CC_T}.theme-pop .pb { box-shadow: inset 3px 3px 0 #7fa8f2, inset -3px -3px 0 #1c4aa6; }
    ${CC_T}.theme-window .pb { box-shadow: inset 2px 2px 0 #fadc8c, inset -2px -2px 0 #b8780a; }

    /* Tags: small labels (window), bubbles (pop), tags with a hole (parchment), framed boxes (rpg). */
    ${CC_T} .gt { border-radius: 0; border: 2px solid var(--k-line); padding: 2px 6px; line-height: 1.4; color: var(--k-ink); background: color-mix(in srgb, var(--t) 24%, var(--k-panel)); overflow: hidden; text-overflow: ellipsis; }
    ${CC_T} .gt.free { background: var(--k-panel); border-style: dashed; }
    ${CC_T}.theme-rpg .gt { background: var(--k-panel); }
    ${CC_T}.theme-rpg .gt.free { border-style: dotted; }
    ${CC_T}.theme-pop .gt { position: relative; overflow: visible; border-radius: 8px; margin-bottom: 8px; }
    ${CC_T}.theme-pop .gt::after { content: ""; position: absolute; left: 6px; bottom: -8px; width: 6px; height: 6px; background: var(--k-line); clip-path: polygon(0 0, 100% 0, 0 100%); }
    ${CC_T}.theme-parchment .gt { border-radius: 2px 8px 8px 2px; padding-left: 12px; position: relative; }
    ${CC_T}.theme-parchment .gt::before { content: ""; position: absolute; left: 4px; top: 50%; width: 4px; height: 4px; margin-top: -2px; background: var(--k-line); border-radius: 50%; }
    ${CC_T}.theme-window .gt { box-shadow: 2px 2px 0 var(--k-line); }
    ${CC_T} .cg-rt svg { width: 10px; height: 10px; }
    ${CC_T} .cg-rt { border-radius: 0; }

    /* The collection and its fields. */
    ${CC_T} .col { margin-top: 14px; padding: 0 0 10px; }
    ${CC_T} .col > :not(.colh) { margin-left: 10px; margin-right: 10px; }
    ${CC_T} .col .colh { margin-bottom: 10px; }
    ${CC_T} .colf { gap: 8px; margin-bottom: 10px; }
    ${CC_T} .cl { margin-bottom: 4px; }
    ${CC_T} .cg { border-top: 2px dotted var(--k-line); }
    ${CC_T} .cg:first-child { border-top: 0; }
    ${CC_T} .cg.cur { box-shadow: none; background: color-mix(in srgb, var(--k-fill) 14%, transparent); }
    ${CC_T} .cg-row { padding: 8px 6px; gap: 6px 10px; }
    ${CC_T} .cgt { color: var(--k-ink); }
    ${CC_T} .cgn { color: var(--k-ink); }
    ${CC_T} .cga { padding: 4px 6px 12px; }
    ${CC_T} .cadd input { border-radius: 0; border: var(--k-bw) solid var(--k-line); height: 36px; padding: 0 10px; background: #fff; color: #14161f; box-shadow: inset 2px 2px 0 rgba(0,0,0,.18); font-family: var(--k-font); }
    ${CC_T}.theme-rpg.dk .cadd input { background: #000; color: #f2f2f2; box-shadow: inset 2px 2px 0 rgba(255,255,255,.22); }
    ${CC_T} .cadd input::placeholder { color: var(--k-sub); opacity: 1; }
    ${CC_T}.theme-rpg.dk .cadd input::placeholder { color: #c4c4c4; }
    ${CC_T} .col > .cadd { margin-top: 10px; }
    ${CC_T} .cge { color: var(--k-ink); border: 2px solid var(--k-line); padding: 4px 6px; background: var(--k-track); }
    /* rpg: the cursor on the game being played and the one open. */
    ${CC_T}.theme-rpg .col:not(.lay-shelf):not(.lay-menu) .cg-row::before { content: ""; flex: none; width: 9px; height: 15px; background: var(--k-ink); clip-path: ${CC_ARROW}; visibility: hidden; }
    ${CC_T}.theme-rpg .col:not(.lay-shelf):not(.lay-menu) :is(.cg.cur, .cg.open) > .cg-row::before { visibility: visible; }
    ${CC_T}.theme-rpg .col:not(.lay-shelf):not(.lay-menu) .cg.open > .cg-row::before { animation: px-blink 1s steps(1, end) infinite; }
    ${CC_T}.theme-rpg .col:not(.lay-shelf):not(.lay-menu) .cgp { padding-left: 18px; }

    /* The collection's layouts (the option collection_layout), in the theme's colours. Shelf: cartridge spines (a hue from the
       title) on boards, the fixed tags as small labels on top, the game being played and the open one pulled up. */
    .col.lay-shelf { --sf-hi: #b07a46; --sf-lo: #7a4b28; --ss: 45%; }
    ha-card:not([class*="theme-"]) .col.lay-shelf { background: #2a1d14; --primary-text-color: #f6ead8; --secondary-text-color: #d9c6aa; --divider-color: rgba(255,255,255,.2); padding: 12px 14px 14px;
      box-shadow: inset 0 0 0 3px #6b4226, inset 0 0 0 4px #3b2616; border-radius: 6px; }
    .cl.shelf { display: grid; grid-template-columns: repeat(auto-fill, 38px); grid-auto-rows: 160px; gap: 10px 4px; justify-content: start; padding: 0 0 10px;
      background: repeating-linear-gradient(to bottom, transparent 0 160px, var(--sf-hi) 160px 162px, var(--sf-lo) 162px 170px); }
    .shelf .cg { display: contents; border: 0; background: none; }
    .shelf .cg-row { align-self: end; flex-direction: column; flex-wrap: nowrap; align-items: center; justify-content: space-between; gap: 4px; width: 38px; height: var(--sh); padding: 6px 0; border-radius: 3px 3px 0 0;
      background: linear-gradient(90deg, hsl(var(--h) var(--ss) 24%), hsl(var(--h) var(--ss) 36%) 45%, hsl(var(--h) var(--ss) 22%)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.16), 2px 0 0 rgba(0,0,0,.35); transition: transform .15s steps(3); }
    .shelf .cg-row::before { content: none !important; }
    .shelf .cg-row:hover { transform: translateY(-4px); }
    .shelf .cg.cur .cg-row { transform: translateY(-10px); }
    .shelf .cg.open .cg-row { transform: translateY(-6px); box-shadow: 0 0 0 2px #ffe08a, 2px 0 0 2px rgba(0,0,0,.35); }
    .shelf .cgt { flex: 1 1 auto; max-height: calc(var(--sh) - 42px); writing-mode: vertical-rl; transform: rotate(180deg); font-size: 12px; font-weight: 600; color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.5); }
    .shelf .cgp { order: -1; flex: none; flex-direction: column; align-items: center; gap: 2px; padding: 0; }
    .shelf .gt { width: 16px; height: 5px; padding: 0; margin: 0; border-radius: 1px; font-size: 0; line-height: 0; border: 0; background: var(--t); box-shadow: 0 0 0 1px rgba(0,0,0,.4); }
    .shelf .gt::before, .shelf .gt::after { content: none; }
    .shelf .cgn { color: #ffe08a; }
    .shelf .cg.cur { background: none; }
    ${CC_T} .shelf .cgt { font-size: var(--k-sm); color: #fff; }
    ${CC_T} .shelf .cg-row { padding: 6px 0; gap: 4px; }
    ${CC_T} .shelf .cgn { color: #fff; }
    ${CC_T} .shelf .gt { width: 16px; height: 5px; padding: 0; margin: 0; border: 0; border-radius: 1px; font-size: 0; line-height: 0; background: var(--t); box-shadow: 0 0 0 1px rgba(0,0,0,.4); overflow: hidden; }
    ${CC_T} .shelf .gt::before, ${CC_T} .shelf .gt::after { content: none !important; }
    .cgh { margin-top: 12px; font-size: 15px; font-weight: 600; color: var(--primary-text-color); }
    /* Menu: big spaced lines, the cursor on the selected one (the open game, else the first). */
    .lay-menu .cg { border-top: 0; }
    .lay-menu .cg.cur { box-shadow: none; }
    .lay-menu .cg-row { gap: 2px 10px; padding: 8px 4px; }
    .lay-menu .cgc { flex: none; width: 10px; height: 12px; background: var(--k-ink, var(--c)); clip-path: ${CC_ARROW}; visibility: hidden; }
    .lay-menu .cg.sel .cgc { visibility: visible; }
    .lay-menu .cgt { flex: 1 1 0; font-size: 15px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; }
    .lay-menu .cgn { padding: 0 6px; font-size: 11px; font-weight: 700; letter-spacing: .08em; border: 2px solid currentColor; }
    .lay-menu .cgp { padding-left: 20px; }
    ${CC_T} .lay-menu .cgt { font-size: var(--k-lg); font-weight: 400; letter-spacing: var(--k-ls); }
    ${CC_T} .lay-menu .cgn { font-size: var(--k-sm); font-weight: 400; }
    ${CC_T}.theme-rpg .lay-menu .cg.sel .cgc { animation: px-blink 1s steps(1, end) infinite; }
    ${CC_T}.theme-window .lay-menu .cg.sel .cgt, ${CC_T}.theme-pop .lay-menu .cg.sel .cgt, ${CC_T}.theme-parchment .lay-menu .cg.sel .cgt { background: var(--k-bar); color: var(--k-bar-ink); padding: 0 4px; }

    /* Per block colours of pop: the title bars are blue, red, yellow and green by turns. */
    ${CC_T}.theme-pop .np { --k-bar: #d8332f; --k-bar-ink: #fff; }
    ${CC_T}.theme-pop .col { --k-bar: #ffd23f; --k-bar-ink: #14161f; }
    ${CC_T}.theme-pop .xt:nth-child(4n + 1) { --k-bar: #ffd23f; --k-bar-ink: #14161f; }
    ${CC_T}.theme-pop .xt:nth-child(4n + 2) { --k-bar: #2fbf71; --k-bar-ink: #14161f; }
    ${CC_T}.theme-pop .xt:nth-child(4n + 3) { --k-bar: #2f6fe0; --k-bar-ink: #fff; }
    ${CC_T}.theme-pop .xt:nth-child(4n + 4) { --k-bar: #d8332f; --k-bar-ink: #fff; }
    ${CC_T}.theme-pop .banner { --k-bar: #2f6fe0; --k-bar-ink: #fff; }

    /* rpg: the titles are set in the border (a panel's label sits on its top line), the icon in a framed box. */
    ${CC_T}.theme-rpg .xt, ${CC_T}.theme-rpg .col, ${CC_T}.theme-rpg .np { overflow: visible; }
    ${CC_T}.theme-rpg .xt { padding: 18px 10px 12px; margin-top: 8px; }
    ${CC_T}.theme-rpg .xt > :not(.xh) { margin: 0; }
    ${CC_T}.theme-rpg .xh { display: contents; }
    ${CC_T}.theme-rpg .xl { position: absolute; top: -9px; left: 12px; max-width: calc(100% - 24px); padding: 0 5px; background: var(--k-panel); }
    ${CC_T}.theme-rpg .xh svg { position: absolute; right: 10px; top: 16px; box-sizing: content-box; width: 14px; height: 14px; padding: 3px; border: 2px solid var(--k-line); color: var(--k-ink); }
    ${CC_T}.theme-rpg .xt > .xv { padding-right: 36px; }
    ${CC_T}.theme-rpg .xt > .seg, ${CC_T}.theme-rpg .xt > .xs { margin-top: 2px; }
    ${CC_T}.theme-rpg .grid { gap: 20px 14px; margin-top: 18px; }
    ${CC_T}.theme-rpg :is(.wbar, .colh) { position: absolute; top: -9px; left: 12px; right: auto; max-width: calc(100% - 24px); min-height: 0; padding: 0 6px; margin: 0; background: var(--k-panel); border: 0; }
    ${CC_T}.theme-rpg .np { margin-top: 18px; padding: 16px 12px 12px; }
    ${CC_T}.theme-rpg .np .wbar { flex: none; margin: 0; }
    ${CC_T}.theme-rpg .col { margin-top: 18px; padding: 18px 0 12px; }
    ${CC_T}.theme-rpg .col .colh { margin: 0; left: 12px; }
    ${CC_T}.theme-rpg .col > :not(.colh) { margin-left: 12px; margin-right: 12px; }
    ${CC_T}.theme-rpg .banner { overflow: hidden; }
    ${CC_T}.theme-rpg .banner .wbar { position: absolute; top: 0; left: 0; right: 0; max-width: none; min-height: var(--k-bh); padding: 0 8px; border-bottom: var(--k-bw) solid var(--k-line); background: var(--k-ink); color: var(--k-panel); }
    ${CC_T}.theme-rpg .banner .wbar .wl { color: var(--k-panel); }
    ${CC_T}.theme-rpg .tro { margin-top: 18px; }
    /* parchment: the title is a line of text over a dotted rule. */
    ${CC_T}.theme-parchment :is(.wbar, .xh, .colh) { border-bottom: 2px dotted var(--k-line); }
    ${CC_T}.theme-parchment .banner .wbar { border-bottom: 2px solid var(--k-line); background: var(--k-btn); }
    ${CC_T}.theme-parchment .xh svg { color: #a9622b; }

    /* The mini card without its banner, and the chips on the banner. */
    ${CC_T} .mini { padding: 0; }
    ${CC_T} .r { border-radius: 0; }
    ${CC_T} .r.pill { background: var(--k-panel); border: 2px solid var(--k-line); color: var(--k-ink); }
    ${CC_T} .banner .r { background: var(--k-panel); color: var(--k-ink); border: 2px solid var(--k-line); line-height: 18px; }
    ${CC_T} .banner .r.pill { background: var(--k-panel); color: var(--k-ink); }
    ${CC_T} .banner .r:hover { background: var(--k-btn-hi); }

    @keyframes px-run { to { transform: translateX(24px); } }
    @keyframes px-blink { 50% { opacity: 0; } }
    ${CC_T} .px-hero { animation: px-run 1.2s steps(8, end) infinite; }
    @media (prefers-reduced-motion: reduce) {
      ${CC_T} *, ${CC_T} *::before, ${CC_T} *::after { animation: none !important; transition: none !important; }
    }
`;
