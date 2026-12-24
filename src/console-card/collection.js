// ── Collection ───────────────────────────────────────────────────────────────
// A retro console's games, managed in the card: a row of tag filters, the games with their tags and a mark on the one
// being played, each game opening its actions in line (play it, toggle the fixed tags, add or remove a free tag, rename,
// delete after an in-line confirmation), and a field to add a game. The games are the `games` attribute of the games
// count sensor; every change goes through the `retro_consoles` actions, targeting the console's media player.
import { CC_SVG, ccIcon } from "./banner.js";

// The fixed tags, in order (each has a text, `tag_<key>`, and a colour); any other tag is free and shown as it is.
export const CC_TAGS = ["todo", "playing", "finished", "completed_100", "dropped", "favorite", "boxed", "loose"];
export const CC_TAG_COLORS = { todo: "#6f7f95", playing: "#2f6fe0", finished: "#2ea043", completed_100: "#d9a21b", dropped: "#d0555a", favorite: "#d6568c", boxed: "#a9764a", loose: "#2f9aa8" };
// Games shown before "Show all".
export const CC_COLLECTION_LIMIT = 8;

// The games of the sensor's attribute, as {uid, title, tags}: what has no title is dropped.
export const ccGames = (list) =>
  list
    .filter((g) => g && g.title != null && String(g.title).trim())
    .map((g) => ({ uid: String(g.uid ?? g.title), title: String(g.title), tags: Array.isArray(g.tags) ? g.tags.map(String).filter(Boolean) : [] }));

// The tags in use: the fixed ones in their order, then the free ones as met.
export const ccTagsUsed = (games) => {
  const used = new Set(games.flatMap((g) => g.tags));
  return [...CC_TAGS.filter((t) => used.has(t)), ...[...used].filter((t) => !CC_TAGS.includes(t))];
};

// What the card shows: the filter (a tag no game has any more is no filter), the games it keeps, those under the limit.
export const ccColView = (state, games) => {
  const tags = ccTagsUsed(games);
  const tag = tags.includes(state.tag) ? state.tag : null;
  const list = tag ? games.filter((g) => g.tags.includes(tag)) : games;
  const shown = state.all ? list : list.slice(0, CC_COLLECTION_LIMIT);
  return { tags, tag, list, shown, open: shown.find((g) => g.uid === state.open) || null };
};

// The state of what is shown (it survives a redraw) and the texts typed (they do not redraw anything).
export const ccColState = (card) => (card._col ||= { tag: null, all: false, open: null, ren: null, del: null, err: "" });
export const ccColDraft = (card) => (card._colDraft ||= { add: "", tag: "", ren: "" });

const ccSame = (a, b) => !!a && !!b && String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
export const ccColCurrent = (m, game) => ccSame(m.current, game.title);

const ccPill = (card, t, extra = "", attrs = "") => {
  const fixed = CC_TAGS.includes(t);
  return `<span class="gt${fixed ? "" : " free"}"${fixed ? ` style="--t:${CC_TAG_COLORS[t]}"` : ""}${attrs}>${rcEsc(fixed ? card._t(`tag_${t}`) : t)}${extra}</span>`;
};

// One game's actions, under its row.
const ccActions = (card, m, g, s, draft) => {
  const t = (k, v) => rcEsc(card._t(k, v));
  const btn = (cls, icon, label) => `<button class="gb ${cls}" data-k="${cls}">${icon ? ccIcon(CC_SVG[icon]) : ""}<span>${t(label)}</span></button>`;
  const cur = ccColCurrent(m, g);
  const fixed = CC_TAGS.map((k, i) => `<button class="chip cg-ft" data-i="${i}" data-k="cg-ft${i}" aria-pressed="${g.tags.includes(k)}">${t(`tag_${k}`)}</button>`).join("");
  const free = g.tags.filter((x) => !CC_TAGS.includes(x));
  const rm = free.map((x, i) => ccPill(card, x, `<button class="cg-rt" data-i="${i}" data-k="cg-rt${i}" aria-label="${rcEsc(card._t("col_remove_tag", { t: x }))}" title="${rcEsc(card._t("col_remove_tag", { t: x }))}">${ccIcon(CC_SVG.close)}</button>`)).join("");
  let last;
  if (s.ren === g.uid) {
    last = `<div class="cadd"><input class="cg-ren-in" data-k="cg-ren-in" type="text" maxlength="120" value="${rcEsc(draft.ren)}" aria-label="${t("col_rename")}"/>${btn("cg-ren-ok", "check", "col_confirm")}${btn("cg-ren-no", "close", "col_cancel")}</div>`;
  } else if (s.del === g.uid) {
    last = `<div class="cadd"><span class="cgq">${t("col_delete_q", { g: g.title })}</span>${btn("cg-yes", "check", "col_confirm")}${btn("cg-no", "close", "col_cancel")}</div>`;
  } else {
    last = `<div class="cadd">${btn("cg-ren", null, "col_rename")}${btn("cg-del", null, "col_delete")}</div>`;
  }
  return `<div class="cga">
      <div class="cadd">${btn("cg-cur", cur ? "pause" : "play", cur ? "col_stop" : "col_make_current")}</div>
      <div class="colf">${fixed}</div>
      ${rm ? `<div class="cgr">${rm}</div>` : ""}
      <div class="cadd"><input class="cg-tag-in" data-k="cg-tag-in" type="text" maxlength="60" value="${rcEsc(draft.tag)}" placeholder="${t("col_add_tag")}" aria-label="${t("col_add_tag")}"/><button class="gb cg-tag-add" data-k="cg-tag-add" aria-label="${t("col_add_tag")}" title="${t("col_add_tag")}">${ccIcon(CC_SVG.plus)}</button></div>
      ${last}
    </div>`;
};

// A shelf spine's colour and height, stable from the game's title: its hue and a height between 124 and 154 px.
export const ccSpine = (title) => {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return `--h:${h % 360};--sh:${124 + ((h >> 3) % 31)}px`;
};

// The section, under the tiles.
export const ccCollection = (card, m) => {
  if (card._config.show_collection === false || m.platform !== "retro" || !m.collection) return "";
  const t = (k, v) => rcEsc(card._t(k, v));
  const s = ccColState(card);
  const draft = ccColDraft(card);
  const { tags, tag, list, shown, open } = ccColView(s, m.collection);
  const chip = (i, label, on) => `<button class="chip cf" data-i="${i}" data-k="cf${i}" aria-pressed="${on}">${rcEsc(label)}</button>`;
  const filters = tags.length
    ? `<div class="colf" role="group" aria-label="${t("col_filter")}">${chip(0, card._t("col_every"), !tag)}${tags.map((x, i) => chip(i + 1, CC_TAGS.includes(x) ? card._t(`tag_${x}`) : x, x === tag)).join("")}</div>`
    : "";
  // The layout (the option `collection_layout`, in the theme's style): the list, a shelf of cartridge spines, or a title
  // screen menu. Only the row differs: the filters, the actions (opened under the list, or under the shelf), the field
  // and the error are the same.
  const view = card._layout();
  const rows = shown
    .map((g, i) => {
      const cur = ccColCurrent(m, g);
      const mark = cur ? `<span class="cgn" role="img" aria-label="${t("col_current")}" title="${t("col_current")}">${view === "menu" ? t("col_current") : ccIcon(CC_SVG.play)}</span>` : "";
      const isOpen = open === g;
      // The shelf shows the fixed tags only, as small labels (their text in a title); a menu line has its cursor.
      const tags = view === "shelf" ? g.tags.filter((x) => CC_TAGS.includes(x)) : g.tags;
      const pills = tags.length ? `<span class="cgp">${tags.map((x) => ccPill(card, x, "", view === "shelf" ? ` title="${t(`tag_${x}`)}"` : "")).join("")}</span>` : "";
      const lead = view === "menu" ? '<span class="cgc" aria-hidden="true"></span>' : "";
      const style = view === "shelf" ? ` style="${ccSpine(g.title)}" title="${rcEsc(g.title)}"` : "";
      const sel = view === "menu" && (open ? isOpen : i === 0);
      return `<li class="cg${cur ? " cur" : ""}${isOpen ? " open" : ""}${sel ? " sel" : ""}"><button class="cg-row" data-i="${i}" data-k="cg-row${i}" aria-expanded="${isOpen}"${style}>${lead}<span class="cgt">${rcEsc(g.title)}</span>${mark}${pills}</button>${isOpen && view !== "shelf" ? ccActions(card, m, g, s, draft) : ""}</li>`;
    })
    .join("");
  const more = list.length > CC_COLLECTION_LIMIT ? `<button class="chip cg-all" data-k="cg-all">${t(s.all ? "col_show_less" : "col_show_all", { n: list.length })}</button>` : "";
  return `<section class="col${view === "list" ? "" : ` lay-${view}`}" aria-label="${t("col_title")}">
      <div class="colh"><span class="nl">${t("col_title")}</span><span class="colc">${rcEsc(card._fmt(m.collection.length))}</span>${card._theme() === "default" ? "" : '<span class="wx" aria-hidden="true">×</span>'}</div>
      ${filters}
      ${rows ? `<ul class="cl${view === "shelf" ? " shelf" : ""}">${rows}</ul>` : `<div class="coln">${t("col_none")}</div>`}
      ${view === "shelf" && open ? `<div class="cgh">${rcEsc(open.title)}</div>${ccActions(card, m, open, s, draft)}` : ""}
      ${more}
      <div class="cadd"><input class="cg-add-in" data-k="cg-add-in" type="text" maxlength="120" value="${rcEsc(draft.add)}" placeholder="${t("col_add")}" aria-label="${t("col_add")}"/><button class="gb cg-add" data-k="cg-add" aria-label="${t("col_add")}" title="${t("col_add")}">${ccIcon(CC_SVG.plus)}</button></div>
      ${s.err ? `<div class="cge" role="alert">${rcEsc(s.err)}</div>` : ""}
    </section>`;
};

// A call of the integration (or of the media player) on the console; a refusal is shown in the card, in a few words.
// Resolves to whether it went through.
export const ccColCall = (card, m, domain, service, data) => {
  const s = ccColState(card);
  const fail = (e) => {
    s.err = String(e?.message || card._t("col_error")).slice(0, 90);
    card._render();
    return false;
  };
  if (!m.ids.media) return Promise.resolve(fail());
  let p;
  try {
    p = Promise.resolve(card._hass.callService(domain, service, { entity_id: m.ids.media, ...data }));
  } catch (e) {
    p = Promise.reject(e);
  }
  return p.then(() => {
    if (s.err) {
      s.err = "";
      card._render();
    }
    return true;
  }, fail);
};

// The section's event wiring.
export const ccColBind = (card, root, m) => {
  if (card._config.show_collection === false || m.platform !== "retro" || !m.collection) return;
  const s = ccColState(card);
  const draft = ccColDraft(card);
  const view = ccColView(s, m.collection);
  const on = (sel, fn) =>
    root.querySelector(sel)?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      fn(ev);
    });
  const redraw = () => card._render();
  const retro = (service, data) => ccColCall(card, m, "retro_consoles", service, data);
  // A text field: kept as it is typed (no redraw), Enter does the action, Escape (when given) drops it.
  const field = (sel, key, enter, cancel) => {
    const el = root.querySelector(sel);
    if (!el) return;
    el.addEventListener("input", () => {
      draft[key] = el.value;
    });
    el.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        enter();
      } else if (ev.key === "Escape" && cancel) cancel();
    });
  };
  // The field emptied: its text is no part of what is drawn, so the redraw may not do it.
  const clear = (sel, key) => {
    draft[key] = "";
    const el = root.querySelector(sel);
    if (el) el.value = "";
  };
  const text = (sel, key) => String(root.querySelector(sel)?.value ?? draft[key] ?? "").trim();

  view.tags.forEach((x, i) => {
    on(`.cf[data-i="${i + 1}"]`, () => {
      s.tag = x;
      s.open = null;
      redraw();
    });
  });
  on('.cf[data-i="0"]', () => {
    s.tag = null;
    s.open = null;
    redraw();
  });
  on(".cg-all", () => {
    s.all = !s.all;
    redraw();
  });
  view.shown.forEach((g, i) => {
    on(`.cg-row[data-i="${i}"]`, () => {
      s.open = s.open === g.uid ? null : g.uid;
      s.ren = s.del = null;
      draft.tag = "";
      redraw();
    });
  });

  const add = () => {
    const title = text(".cg-add-in", "add");
    if (!title) return;
    retro("add_game", { title }).then((ok) => {
      if (!ok) return;
      clear(".cg-add-in", "add");
      redraw();
    });
  };
  field(".cg-add-in", "add", add);
  on(".cg-add", add);

  const g = view.open;
  if (!g) return;
  on(".cg-cur", () => (ccColCurrent(m, g) ? ccColCall(card, m, "media_player", "media_stop", {}) : ccColCall(card, m, "media_player", "select_source", { source: g.title })));
  CC_TAGS.forEach((k, i) => {
    on(`.cg-ft[data-i="${i}"]`, () => retro(g.tags.includes(k) ? "remove_tag" : "add_tag", { game: g.uid, tag: k }));
  });
  g.tags
    .filter((x) => !CC_TAGS.includes(x))
    .forEach((x, i) => {
      on(`.cg-rt[data-i="${i}"]`, () => retro("remove_tag", { game: g.uid, tag: x }));
    });
  const addTag = () => {
    const tag = text(".cg-tag-in", "tag");
    if (!tag) return;
    retro("add_tag", { game: g.uid, tag }).then((ok) => {
      if (!ok) return;
      clear(".cg-tag-in", "tag");
      redraw();
    });
  };
  field(".cg-tag-in", "tag", addTag);
  on(".cg-tag-add", addTag);

  on(".cg-ren", () => {
    s.ren = g.uid;
    s.del = null;
    draft.ren = g.title;
    redraw();
  });
  const rename = () => {
    const title = text(".cg-ren-in", "ren");
    if (!title || title === g.title) {
      s.ren = null;
      redraw();
      return;
    }
    retro("rename_game", { game: g.uid, title }).then((ok) => {
      if (!ok) return;
      s.ren = null;
      redraw();
    });
  };
  const cancel = () => {
    s.ren = s.del = null;
    redraw();
  };
  field(".cg-ren-in", "ren", rename, cancel);
  on(".cg-ren-ok", rename);
  on(".cg-ren-no", cancel);
  on(".cg-del", () => {
    s.del = g.uid;
    s.ren = null;
    redraw();
  });
  on(".cg-no", cancel);
  on(".cg-yes", () =>
    retro("remove_game", { game: g.uid }).then((ok) => {
      if (!ok) return;
      s.open = s.del = null;
      redraw();
    }),
  );
};

export const CC_COLLECTION_STYLES = `
    /* The collection of a retro console: the tag filters, the games, each one opening its actions in line. */
    .col { margin-top: 12px; padding: 10px 12px 12px; border-radius: 14px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .colh { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; }
    .colc { font-size: 12px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
    .colf { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
    .col .chip { min-height: 28px; padding: 0 10px; font-size: 12px; border-radius: 14px; }
    .col .chip[aria-pressed="true"] { border-color: color-mix(in srgb, var(--c) 60%, transparent); color: color-mix(in srgb, var(--c) 40%, var(--primary-text-color, #212121));
                                      background: color-mix(in srgb, var(--c) 10%, transparent); }
    .cl { list-style: none; margin: 0; padding: 0; }
    .cg { border-top: 1px solid var(--divider-color, rgba(127,127,127,.2)); }
    .cg:first-child { border-top: 0; }
    .cg.cur { box-shadow: inset 3px 0 0 var(--c); }
    .cg-row { all: unset; box-sizing: border-box; cursor: pointer; display: flex; flex-wrap: wrap; align-items: center; gap: 3px 8px; width: 100%; padding: 8px 6px 8px 10px; }
    .cg-row:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; border-radius: 8px; }
    .cgt { flex: 0 1 auto; min-width: 0; font-size: 14px; font-weight: 500; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cgn { flex: none; display: grid; place-items: center; color: var(--c); }
    .cgn svg { width: 13px; height: 13px; fill: currentColor; }
    .cgp { flex: 1 0 100%; display: flex; flex-wrap: wrap; gap: 4px; }
    .gt { display: inline-flex; align-items: center; gap: 3px; max-width: 100%; padding: 0 8px; border-radius: 10px; font-size: 11px; font-weight: 500; line-height: 18px; white-space: nowrap;
          --t: var(--secondary-text-color); color: color-mix(in srgb, var(--t) 75%, var(--primary-text-color, #212121)); background: color-mix(in srgb, var(--t) 16%, transparent); overflow: hidden; text-overflow: ellipsis; }
    .gt.free { background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent); }
    .cga { display: flex; flex-direction: column; gap: 8px; padding: 2px 6px 10px 10px; }
    .cgr { display: flex; flex-wrap: wrap; gap: 6px; }
    .cg-rt { all: unset; cursor: pointer; display: grid; place-items: center; width: 16px; height: 16px; margin-right: -4px; border-radius: 50%; }
    .cg-rt:hover { background: var(--cc-track); }
    .cg-rt svg { width: 10px; height: 10px; }
    .cg-rt:focus-visible { outline: 2px solid var(--primary-color); }
    .cadd { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .cadd input { flex: 1 1 120px; min-width: 0; box-sizing: border-box; height: 34px; padding: 0 10px; border-radius: 17px; font: inherit; font-size: 13px; color: var(--primary-text-color);
                  background: transparent; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
    .cadd input:focus { outline: 2px solid var(--primary-color); outline-offset: 1px; }
    .col .gb { min-height: 34px; padding: 0 11px; }
    .cgq { flex: 1 1 100%; font-size: 13px; color: var(--primary-text-color); }
    .cg-all { margin-top: 6px; }
    .coln { padding: 6px 2px 8px; font-size: 13px; color: var(--secondary-text-color); }
    .cge { margin-top: 8px; font-size: 12px; color: var(--rc-alert, #d0555a); }
    .col > .cadd { margin-top: 8px; }
`;
