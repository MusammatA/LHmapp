# Through the Mind of Raskolnikov

An interactive literary map and storybook game based on Fyodor Dostoevsky's *Crime and Punishment*. Readers follow Raskolnikov through thirteen locations in nineteenth-century St. Petersburg, tracing his psychological journey from isolation, through conflict and rupture, into separation, and finally toward confession.

Built by Musammat Aktar as a final project for Professor Kitzinger's Literature Humanities course at Columbia University (2025–2026).

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Editing Content](#editing-content)
- [Technical Notes](#technical-notes)
- [Accessibility](#accessibility)
- [Changelog](#changelog)
- [Credits and Sources](#credits-and-sources)

---

## Overview

The site has two ways to explore the novel:

1. **The map.** A hand-styled, storybook map of St. Petersburg. Each story location has a small building drawn from the novel's description of the place, joined by a dirt road in reading order.
2. **Story mode.** A guided, chapter-by-chapter reading. Each point has a location photo and an illustration, a short description, the original quotation, a literary analysis, and an ambient soundscape.

A light game layer ties the two together. Readers discover locations, unlock the five psychological phases, collect a piece of evidence from the novel at each point, and finish with an illustrated epilogue.

## Features

### Map

- Free OpenStreetMap tiles, recoloured in the browser into a fairy-tale meadow: blue water with drifting waves and swirls, green land with grass, flowers and pebbles, and dirt-coloured roads.
- A cartoon building at each of the 13 locations, based on the novel's descriptions, for example Raskolnikov's yellow garret tenement, the pawnbroker's building with its lit fourth-floor window, and Sonya's house by the canal.
- A dirt road connecting the locations in story order, and a colour-coded key for the five phases.
- A small mysterious figure in a trench coat and top hat. He marks the reader's current point in the story, smokes, and walks between locations.
- Ambient life on the map:
  - Grass springs up and sways around the cursor, and ripples appear over water.
  - A whale surfaces in Neva Bay.
  - Wind swirls drift across the screen.
  - A horse-drawn telega trots along the road.
  - A gull flies over the Neva.
- Locked buildings stay greyed out with a "?" until visited, then pop into colour.
- Evening scenes dim the map and light the windows.
- Labels shrink to number badges when zoomed out and are hidden in the world view.
- A red pin marks Columbia Literature Humanities.

### Story Mode

- Thirteen chapters with backgrounds coloured by phase:
  - light yellow: isolation
  - light orange: conflict
  - light red: rupture
  - light blue: separation
  - white: confession
- Old-novel page styling, with storybook lettering (IM Fell English), inked frames and folk-art details.
- Two images per point, with side arrows, keyboard arrows or swipe to switch between them.
- A **Read Quote & Analysis** tab with a fitted, scrollable reading box. Every quote links to the source text.
- A jump bar of numbered, phase-coloured dots for moving between chapters.
- A timeline of the novel's fourteen days.
- The figure strolls along a "street" to the Next button on each slide. He reacts to the scene: nervous at the murder and the police station, and tipping his hat at Sonya's.
- Ambient soundscapes per scene, plus soft sound effects (page turns, chimes, footsteps). All of them respect the Sound On/Off control and the volume slider.

### Game Layer

- **Quest Log:** points discovered, phases unlocked, a progress bar and the next destination.
- **Evidence Satchel:** thirteen collectible items from the novel, such as the axe, the stolen purse and Sonya's cypress cross. Each is awarded when the reader opens a point's quote and analysis.
- **Achievements:** pop-ups when a phase is unlocked, evidence is found or the quest is completed.
- **Continue where you left off:** progress is saved in the browser.
- **Epilogue:** an illustrated closing scene of Sonya and Raskolnikov on a hill above the river at sunset, the novel's closing line, and the reader's collected evidence.
- **Journey Card:** a downloadable image summarising the reader's progress.

### Other Screens

- **Abstract Map:** the story as a horizontal psychological timeline.
- **User Guide**, **Works Cited** and **About Developer**, with GitHub and LinkedIn links.
- **Settings:** sound on/off, volume (10–100%), and light or dark mode.
- **Title screen:** styled as a book cover, showing the reader's progress.

## Getting Started

The project is plain HTML, CSS and JavaScript, with no framework and no build step.

```bash
git clone https://github.com/MusammatA/LHmapp.git
cd LHmapp
python3 -m http.server 8000
# then visit http://localhost:8000
```

You can also open `index.html` directly in a browser. An internet connection is required for the map tiles, Leaflet and the web fonts.

**Browser support:** current versions of Chrome, Edge, Firefox and Safari. The downloadable journey card works best in Chrome, Edge and Firefox.

## Project Structure

```
LHmapp/
├── index.html          Page shell, overlays, controls, and the SVG filter that recolours the map
├── css/
│   └── styles.css      All styling: layout, themes, story pages, map art, animations, responsive rules
├── js/
│   ├── data.js         Story events, coordinates, media, quotes, analysis, evidence items, day/dusk
│   ├── map.js          Leaflet map: markers, buildings, road, labels, figure, water life, townsfolk
│   ├── app.js          App controller: intro, tabs, story mode, audio, sound effects, quest, epilogue
│   ├── figure.js       The mysterious figure (SVG) used on the map and in story mode
│   ├── buildings.js    Cartoon buildings for each story location (SVG)
│   ├── evidence.js     Icons for the 13 evidence items (SVG)
│   ├── epilogue.js     The epilogue painting (SVG)
│   └── ui.js           Legacy helper, no longer loaded by index.html
├── assets/
│   └── developer.jpg   Photo on the About Developer screen
└── Slide 1/ … Slide 14/  Images, video and sound for each story point
```

## Editing Content

All story content lives in `js/data.js`. Story mode shows the points in the order of `STORY_EVENTS`.

| What to change | Fields in `js/data.js` |
|---|---|
| Text | `locationName`, `mapLabel`, `address`, `description`, `quote`, `quoteSource`, `analysis`, `dayRange` |
| Map position | `lat`, `lng` |
| Images and video | `mediaFiles` (paths inside the `Slide N/` folders) |
| Sound | `soundFiles`, `soundLeadInMs`, `soundFadeInMs`, `soundVolumeBoost` |
| Psychological phase | `PSYCHOLOGY_PHASE_BY_TITLE` (isolation, conflict, rupture, separation, confession) |
| Evidence items | `EVIDENCE_BY_ID` |
| Day or dusk scenes | `DUSK_SCENES` |

The quote source link is set once, in `QUOTE_SOURCE_URL`, and applies to every slide.

```js
mediaFiles: Object.freeze([
  "Slide 7/location-photo.jpg",
  "Slide 7/illustration.png"
])
```

Supported media formats are `.png`, `.jpg`, `.jpeg`, `.webp`, `.mp4`, `.mov` and `.webm`. For sharp images, use files at least 1400 px wide.

To change a building or an evidence icon, edit the matching entry in `js/buildings.js` or `js/evidence.js`. Entries use the same ids as `js/data.js`.

After editing, run a quick syntax check:

```bash
for f in js/*.js; do node --check "$f"; done
```

## Technical Notes

- **Map styling.** The OpenStreetMap tiles stay unchanged on the server. An SVG filter in `index.html` recolours them in the browser by detecting water, parks, roads and land from the tiles' own colours, then adds tiled wave and grass textures. No tile API key is needed.
- **Cursor effects.** Tiles load with `crossOrigin: "anonymous"` (OpenStreetMap allows this), so the page can sample the colour under the cursor and grow grass on land or ripples on water.
- **Artwork.** The figure, buildings, evidence icons, epilogue painting, whale, cart and gull are all inline SVG drawn in code. There are no image files for them, and they animate with CSS.
- **Sound effects.** Synthesized with the Web Audio API. No audio files are used for them.
- **Saved progress.** Reading progress, discovered points and collected evidence are stored in `localStorage` and never leave the reader's browser.
- **Cache busting.** Stylesheet and script links carry a `?v=` version string. Bump it after changes so returning visitors get the new files.

## Accessibility

- All motion (waves, wind, whale, grass, the walking figure, the painting's animation) is disabled when the operating system's *reduce motion* setting is on.
- Keyboard controls:

  | Key | Action |
  |---|---|
  | `]` or `Page Down` | Next slide |
  | `[` or `Page Up` | Previous slide |
  | `←` `→` | Switch photos |
  | `Esc` | Exit story mode, close dialogs |
  | `Enter` | Start from the title screen |

- Images and illustrations have text alternatives, and dialogs and progress messages are announced to screen readers.
- Colour is never the only indicator: every phase colour appears alongside its name.

## Changelog

### November 2026: Storybook game redesign

**Look and feel**
- Recoloured the OpenStreetMap basemap as a cartoon storybook map: fairy-tale meadow land, blue water with moving waves and swirls, and dirt roads.
- Added a cartoon building for each location and a dirt road connecting them in story order.
- Restyled the whole interface with storybook lettering, inked outlines and old-novel parchment pages.
- Recoloured the top tabs and map controls light blue (`#B9D9EB`) and added light and dark modes.
- Redesigned the title screen as a book cover, then simplified it.

**Story mode**
- Gave each phase its own background colour, matching the Abstract Map.
- Added side arrows for switching photos, a jump bar and a phase-coloured timeline.
- Made the Read Quote & Analysis tab fit its column, with a visible scroll bar and a "scroll for more" hint.
- Linked every quote to the source text.
- Photos now fill the frame with a light old-print finish.

**Game layer**
- Added the Quest Log, phase gems, achievements and "continue where you left off".
- Added the Evidence Satchel, with 13 collectible items from the novel.
- Added the illustrated epilogue and a downloadable journey card.
- Buildings unlock as you visit them, and evening scenes dim the map.

**Characters and ambient life**
- Added the mysterious figure on the map and in story mode. He smokes, walks with a natural gait and reacts to key scenes.
- Added a whale, wind swirls, a horse-drawn telega, a gull, and grass and ripples that follow the cursor.
- Added synthesized sound effects for page turns, chimes, footsteps and the whale's splash.

**Usability**
- Added keyboard and swipe controls, a one-time welcome tip, and compact map labels.
- Raised the volume range to 100%.

**Fixes**
- Corrected two coordinates: the Nikolaevsky Bridge point now sits over the Neva, and the woman-in-the-canal scene is on the Voznesensky Bridge.
- Map labels now stay beside their dots when you zoom.
- Story text is no longer cut off.

**Content**
- Removed the Home and Detroit markers and kept a single red pin for Columbia Literature Humanities.
- Added the developer photo, a new description, and GitHub and LinkedIn links.

### April–May 2026: First release

- Interactive Leaflet map with numbered story markers, and a guided slideshow with media, quotes, analysis and soundscapes.
- Abstract Map timeline, User Guide, Works Cited and About Developer screens.
- Zoom-out control and global markers.
- Many layout and stability fixes to story mode and the reading box.

For the full, commit-by-commit history, see the [commit log](https://github.com/MusammatA/LHmapp/commits/main).

## Credits and Sources

- **Text:** Fyodor Dostoevsky, *Crime and Punishment*, translated by Constance Garnett ([source text, PDF](https://www.planetpublish.com/wp-content/uploads/2011/11/Crime_and_Punishment_T.pdf)).
- **Map data:** © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- **Map library:** [Leaflet](https://leafletjs.com/).
- **Fonts:** [IM Fell English](https://fonts.google.com/specimen/IM+Fell+English) by Igino Marini, via Google Fonts.
- **Images, video and sound:** see the Works Cited screen in the site.

With thanks to Professor Kitzinger for guiding the readings and supporting this project.

**Author:** Musammat Aktar, [GitHub](https://github.com/MusammatA) · [LinkedIn](https://www.linkedin.com/in/musammat-aktar-3585b5321/)
