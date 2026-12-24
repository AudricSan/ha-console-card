# Changelog

## Unreleased

### Features
- **Retro consoles**: the card now finds the consoles of the `retro_consoles` integration (NES, SNES, Mega Drive, Game Boy and the like), one device and one media player each, without any configuration. The state (off, on, playing), the game being played and the play time of the day follow the media player; the tiles show the games of the collection, the finished ones and the year; the power switch turns the console on and off. The collection is managed in the card, under the tiles: the games carry tags (the fixed `todo`, `playing`, `finished`, `completed_100`, `dropped`, `favorite`, `boxed`, `loose`, and free ones), with a filter by tag, a mark on the game being played, and, on a tap, in-line actions (play or stop it, toggle tags, add a free tag, rename, delete after a confirmation in the card) and a field to add a game; the first 8 games are shown, then *Show all*. The `show_collection` option (default `true`) hides it. The banner draws a cartridge or disc console, or a handheld, in its family's colours (Nintendo grey and violet, Sega black, Sony grey), and the `entities` option takes `games_count`, `finished_games` and `current_game`.
- **Card themes**: the new `theme` option (`default`, `rpg`, `window`, `pop`, `parchment`; *Card style* in the editor) dresses the whole card and the mini card, on every platform: the banner with its pixel room, the game on screen, the tiles, the power button, the collection (filters, tags, fields). `rpg` is a monochrome handheld RPG (double borders, titles set in the border, bars of ten segments, black on white or white on black with a dark Home Assistant theme), `window` cream windows with a yellow title bar, `pop` colourful pixel windows with comic bubbles, `parchment` parchment panels with brown relief buttons. They use two embedded pixel fonts (Press Start 2P and Pixelify Sans, OFL, no request at run time; licence in `licenses/`), which adds about 75 KB to the card. The animations stop under *reduce motion*. `default` is the current look. The former values `pixel`, `menu` and `shelf` are read as `pop`, `rpg` and `parchment` with the shelf.
- **Collection layout**: the new `collection_layout` option (`list`, `shelf`, `menu`; *Collection layout* in the editor) lays out a retro console's collection as a list, a shelf of cartridge spines or a menu with a cursor, in the style of the theme, with the same actions.

### Fixes
- Editor: the help of the console entity and the *no game console found* message now name the retro consoles (Retro Consoles integration), and the help of the power switch and of the play time sensor no longer suggest a retro console needs them.

## 1.2.4 - 2026-12-12

### Fixes
- **The cards no longer stay in English on the first opening of the app**: only English ships in the bundle, every other language is fetched when a card first needs it, and the cards are redrawn once it is in. That redraw only reached the cards attached to the page, while Home Assistant builds a view's cards and gives them their state before attaching them (one by one in the masonry view, and a cached view keeps them detached): a card drawn in English meanwhile kept English until the page was reloaded. Every card and visual editor configured so far is now redrawn, attached or not; the visual editor sets its fields and lists again once the translations are in; the language picked in Home Assistant's profile is fetched at start-up even when the page does not show it yet; and a language file that fails to load (a cold start, a network hiccup) is fetched again a few times, with a growing delay.
- **Outline buttons, as on the other ha-* cards**: the console's controls, the screen time steppers and the bonus choices have a thin outline on a see-through face (no filled face any more); the main action and a pressed toggle have an accent outline and icon, a hovered button a light accent face. Text buttons use the 13 px text and 18 px radius of the other cards' buttons and keep their height; the reading tiles have the 10 px tile radius.

## 1.2.3 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.2.2 - 2026-12-03

### Fixes
- **Child devices** (Home Assistant 2026.12 splits multi-outlet and multi-channel devices of Matter, ZHA, HomeKit and UniFi into child devices): an entity whose child device has no area of its own takes the area of its parent device in the room filter, so it no longer drops out of its room.

## 1.2.1 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.2.0 - 2026-11-25

### Features

- Switch: tapping the screen time ring opens a panel to set today's limit (− / + in 15-minute steps, *No limit*), on the `max_screentime` number found by the discovery or set in `entities` (#17)
- Switch: `bonus_minutes` takes a list, offered as bonus choices in that panel, the first one on the bonus button (#16)

## 1.1.4 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/console-card/` (entry `src/console-card/index.js`), `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.1.3 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.1.2 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.1.1 - 2026-11-20

### Fixes
- The mini card's detail button keeps its frosted glass on older Safari / iOS (`-webkit-backdrop-filter`).

### Performance
- The PS5-MQTT console is looked for among the MQTT entities only, not every entity of Home Assistant, on each state change.
- The console's entities (and its PSN / Xbox account) are found again only when what that search reads of the states changes (an entity of its device, integration or MQTT appearing or going, the title an Xbox plays), not on every state change of Home Assistant.
- About 425 lines of the shared base that this card never used are gone: the bundle shrinks from 229 KB to 207 KB (139 KB to 118 KB with the translations split).

## 1.1.0 - 2026-11-18

### Features
- **Play time today**: a *Played today* tile, counted from Home Assistant's history since midnight for PlayStation (PSN and PS5-MQTT, counted once) and Xbox, or read from a sensor with the new `play_time` option (a `history_stats` sensor, in its unit); `show_play_time: false` hides it ([#4](https://github.com/juju35/ha-console-card/issues/4)).

## 1.0.0 - 2026-11-18

### Features
- **Console card** (`custom:console-card`) for the PlayStation Network, PS5-MQTT, Xbox and Nintendo Switch Parental Controls integrations ([ha-media-card#20](https://github.com/juju35/ha-media-card/issues/20)).
- **Illustrated header**: the TV and the console on a TV stand, each model drawn (PS5, PS4, Xbox Series X, Series S, One, Switch, Switch 2); the game's cover on the TV while it plays, its light breathing on the wall and a gleam crossing the screen; the home screen when online, a dark screen in standby; day and night following the Home Assistant theme (`illustration_theme` forces it).
- **What is on screen**: the cover, the game, the session's length, the Xbox genre and achievements; the app in use; the last time the console was seen; a Switch's ring of screen time (used of today's limit, time left, no limit, time's up).
- **Tiles**: trophy level and PlayStation Plus; Gamerscore, party, friends, storage and Game Pass; bedtime, restriction mode, software and bonus time. **Trophies** by grade for a PlayStation account.
- **Controls**: power (PS5-MQTT switch, Xbox remote or `power`), Home on Xbox, bonus time (`bonus_minutes`) and suspend / resume on a Switch.
- **Mini card** (`custom:console-mini-card`): the banner with the state as the pill and the game and the session (or the screen time) as chips, a zoom to the full card.
- Discovery by the integrations' translation keys (else by entity ID and name), across the console's device, its PlayStation account's device and the Xbox account playing what it shows; `entities` overrides any role.
- Visual editor for every option; 22 languages, loaded on demand.
