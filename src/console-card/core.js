/**
 * console-card / console-mini-card: a game console, illustrated. The TV and the console in their corner of the living
 * room, the game being played with its cover, the account's trophies or Gamerscore, a Switch's screen time, and the
 * power, home and bonus-time controls.
 * https://github.com/juju35/ha-console-card
 */

// The colour of each platform: on the badge, the pill, the TV's light and the console's LED while it plays.
export const CC_ACCENTS = { playstation: "#2f6fe0", xbox: "#2ea043", switch: "#e5383b", retro: "#7c5cc4" };
export const CC_ICONS = { playstation: "mdi:sony-playstation", xbox: "mdi:microsoft-xbox", switch: "mdi:nintendo-switch", retro: "mdi:controller-classic" };
// One loop of the illustration's animations (s): the TV's light breathes once, a gleam crosses its screen once. The
// GIFs record one loop.
export const CC_LOOP = 3;
// The states drawn in colour: the others are grey (standby, offline) or an alert (time's up).
export const CC_ACTIVE = ["playing", "online"];
// The card's themes (option `theme`): the current look, and four retro ones drawn from game UIs (`rpg`, a monochrome
// handheld RPG; `window`, cream and yellow desktop windows; `pop`, colourful pixel pop; `parchment`, parchment panels).
// A theme other than the default is a `theme-<name>` class on the card's root.
export const CC_THEMES = ["default", "rpg", "window", "pop", "parchment"];
// The retro themes' former names, still read: the pixel screen is `pop`, the title screen menu is `rpg`, the cartridge
// shelf is `parchment` (its collection laid out as a shelf).
export const CC_THEME_LEGACY = { pixel: "pop", menu: "rpg", shelf: "parchment" };
// How the collection of a retro console is laid out (option `collection_layout`), whatever the theme.
export const CC_LAYOUTS = ["list", "shelf", "menu"];
