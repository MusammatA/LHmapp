(function attachStoryBuildings(globalScope) {
  // Cartoon buildings for each story point, drawn on a 48 x 48 grid with a
  // thick ink outline. Each one follows how the place is described in the
  // novel. Keyed by the story event id in js/data.js.
  const INK = "#2a1c12";

  function wrap(inner, label) {
    return `<svg class="story-building" viewBox="0 0 48 48" role="img" aria-label="${label}">
  <g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${inner}</g>
</svg>`;
  }

  const BUILDINGS = {
    // A tall, shabby five-storey tenement; his "cupboard" room is the tiny
    // garret window right under the roof, with peeling yellow walls.
    "tenement-origin": () => wrap(`
      <rect x="11" y="8" width="26" height="36" fill="#e9cf6f"/>
      <path d="M9 9 L24 2 L39 9 Z" fill="#8a5a3b"/>
      <rect x="21" y="4.6" width="6" height="3.6" fill="#ffe9a8"/>
      <g fill="#6d8fb0">
        <rect x="14" y="12" width="5" height="5"/><rect x="29" y="12" width="5" height="5"/>
        <rect x="14" y="20" width="5" height="5"/><rect x="29" y="20" width="5" height="5"/>
        <rect x="14" y="28" width="5" height="5"/><rect x="29" y="28" width="5" height="5"/>
      </g>
      <rect x="21" y="35" width="6" height="9" fill="#6b4226"/>
      <path d="M12 16 l3 2 M34 31 l2 3" stroke="#b49a3e" stroke-width="1"/>`, "Raskolnikov’s tenement"),

    // A dingy basement drinking house with steps down and a hanging sign.
    "marmeladov-tavern": () => wrap(`
      <rect x="8" y="20" width="32" height="20" fill="#c98d5b"/>
      <path d="M6 21 L24 11 L42 21 Z" fill="#7a3f2a"/>
      <rect x="11" y="34" width="26" height="10" fill="#5b3a22"/>
      <rect x="20" y="36" width="8" height="8" fill="#ffcf6a"/>
      <path d="M17 44 h14" stroke-width="1.2"/>
      <path d="M38 24 h6 M41 24 v3" stroke-width="1.2"/>
      <rect x="37" y="27" width="8" height="6" rx="1" fill="#e8c27a"/>
      <rect x="12" y="24" width="6" height="5" fill="#ffcf6a"/><rect x="30" y="24" width="6" height="5" fill="#ffcf6a"/>`, "Tavern"),

    // A poor, crooked tenement with a smoky staircase and a chimney.
    "marmeladov-tenement": () => wrap(`
      <path d="M12 44 L12 14 L36 12 L36 44 Z" fill="#b8b0a2"/>
      <path d="M9 15 L24 5 L39 12 Z" fill="#6d5a4a"/>
      <rect x="30" y="3" width="4" height="8" fill="#7b4b33"/>
      <circle class="story-building__smoke" cx="32" cy="1" r="2" fill="#e6e6e6" stroke="none"/>
      <g fill="#ffd77a"><rect x="15" y="18" width="5" height="6"/><rect x="28" y="17" width="5" height="6"/>
      <rect x="15" y="28" width="5" height="6"/></g>
      <rect x="28" y="27" width="5" height="6" fill="#5d6f80"/>
      <rect x="20" y="36" width="7" height="8" fill="#5b3a22"/>`, "Marmeladov’s tenement"),

    // A tree-lined boulevard: a leafy tree, a bench and a street lamp.
    "k-boulevard": () => wrap(`
      <rect x="13" y="26" width="4" height="16" fill="#7a4a2a"/>
      <circle cx="15" cy="20" r="10" fill="#5fae4f"/>
      <circle cx="10" cy="17" r="4" fill="#78c466" stroke="none"/>
      <rect x="22" y="34" width="16" height="3" fill="#9a6a3c"/>
      <path d="M24 37 v6 M36 37 v6 M22 30 h16" stroke-width="1.4"/>
      <path d="M42 43 V18" stroke-width="2"/>
      <rect x="39" y="12" width="6" height="7" rx="1" fill="#ffe08a"/>`, "Boulevard"),

    // The horse dream: the little village church with a green onion dome.
    "river-embankment": () => wrap(`
      <rect x="14" y="22" width="20" height="22" fill="#f1ece0"/>
      <rect x="19" y="14" width="10" height="9" fill="#f1ece0"/>
      <path d="M17 15 Q24 2 31 15 Z" fill="#3f9b6a"/>
      <path d="M24 3 V-1 M22 1 h4" stroke-width="1.2"/>
      <path d="M11 23 L24 18 L37 23 Z" fill="#3f9b6a"/>
      <path d="M21 44 V35 Q24 31 27 35 V44 Z" fill="#7a4a2a"/>
      <rect x="17" y="27" width="4" height="5" fill="#ffd77a"/><rect x="27" y="27" width="4" height="5" fill="#ffd77a"/>`, "Village church from the horse dream"),

    // The Haymarket: striped market stalls on the square.
    "sennaya-square": () => wrap(`
      <rect x="6" y="28" width="16" height="14" fill="#d8b47a"/>
      <path d="M4 28 L14 20 L24 28 Z" fill="#d64b3b"/>
      <path d="M9 28 L14 20 M19 28 L14 20" stroke="#fff3df" stroke-width="2"/>
      <rect x="26" y="26" width="16" height="16" fill="#d8b47a"/>
      <path d="M24 26 L34 17 L44 26 Z" fill="#3e7cc2"/>
      <path d="M29 26 L34 17 M39 26 L34 17" stroke="#fff3df" stroke-width="2"/>
      <circle cx="11" cy="38" r="2" fill="#e8a33d"/><circle cx="16" cy="38" r="2" fill="#9cc84a"/>
      <circle cx="31" cy="37" r="2" fill="#c84a4a"/><circle cx="37" cy="37" r="2" fill="#e8a33d"/>`, "Haymarket stalls"),

    // The pawnbroker's building: a huge tenement with a courtyard archway;
    // her fourth-floor window glows red.
    "moneylenders-residence": () => wrap(`
      <rect x="6" y="8" width="36" height="36" fill="#c7b48f"/>
      <path d="M4 9 L24 2 L44 9 Z" fill="#5f4a3a"/>
      <g fill="#6d8fb0">
        <rect x="9" y="12" width="5" height="5"/><rect x="18" y="12" width="5" height="5"/><rect x="34" y="12" width="5" height="5"/>
        <rect x="9" y="20" width="5" height="5"/><rect x="18" y="20" width="5" height="5"/><rect x="25" y="20" width="5" height="5"/><rect x="34" y="20" width="5" height="5"/>
        <rect x="9" y="28" width="5" height="5"/><rect x="34" y="28" width="5" height="5"/>
      </g>
      <rect class="story-building__glow" x="25" y="12" width="5" height="5" fill="#d8322b"/>
      <path d="M17 44 V35 Q24 27 31 35 V44 Z" fill="#3b2a1d"/>`, "Pawnbroker’s building"),

    // The police office: an official building with columns and a flag.
    "police-station": () => wrap(`
      <rect x="8" y="18" width="32" height="26" fill="#e4dccb"/>
      <path d="M5 19 L24 9 L43 19 Z" fill="#9c8a6a"/>
      <g fill="#f7f2e6"><rect x="11" y="22" width="4" height="20"/><rect x="18" y="22" width="4" height="20"/>
      <rect x="26" y="22" width="4" height="20"/><rect x="33" y="22" width="4" height="20"/></g>
      <path d="M24 9 V0" stroke-width="1.4"/>
      <path d="M24 1 h9 v3 h-9 Z" fill="#ffffff" stroke-width="1"/>
      <path d="M24 4 h9 v3 h-9 Z" fill="#2f5bb8" stroke-width="1"/>
      <path d="M24 7 h9 v2.6 h-9 Z" fill="#d23a2e" stroke-width="1"/>
      <rect x="6" y="42" width="36" height="3" fill="#9c8a6a"/>`, "Police station"),

    // The courtyard off Voznesensky Avenue: a blank wall and the big stone
    // he hid the stolen purse under.
    "voznesensky-loot": () => wrap(`
      <rect x="4" y="12" width="40" height="22" fill="#c9b9a0"/>
      <path d="M4 18 h40 M4 25 h40 M14 12 v6 M30 12 v6 M22 18 v7 M38 18 v7 M10 25 v9 M26 25 v9" stroke-width="1"/>
      <path d="M8 44 Q10 33 22 32 Q36 32 40 44 Z" fill="#9a958a"/>
      <path d="M16 38 q4 -2 8 0" stroke-width="1"/>
      <path d="M38 44 l-1 -4 M40 44 l0 -5 M42 44 l1 -4" stroke="#3f8a3a" stroke-width="1.2"/>`, "Courtyard stone"),

    // Nikolaevsky Bridge over the Neva.
    "nikolaevsky-bridge": () => wrap(`
      <rect x="2" y="34" width="44" height="12" fill="#4f9fd9" stroke="none"/>
      <path d="M4 40 q4 -2 8 0 t8 0 M26 43 q4 -2 8 0 t8 0" stroke="#e8f6ff" stroke-width="1.2" fill="none"/>
      <path d="M2 28 H46 V32 Q35 18 24 32 Q13 18 2 32 Z" fill="#b8a07a"/>
      <path d="M4 28 V22 M14 28 V22 M24 28 V22 M34 28 V22 M44 28 V22 M4 22 H44" stroke-width="1.4"/>
      <rect x="22" y="12" width="4" height="10" fill="#6b5a4a"/>
      <circle cx="24" cy="11" r="2.6" fill="#ffe08a"/>`, "Nikolaevsky Bridge"),

    // A small canal bridge with lamp posts, where the woman jumps into
    // the water.
    "bridge-after-razumikhin": () => wrap(`
      <rect x="2" y="32" width="44" height="14" fill="#4f9fd9" stroke="none"/>
      <path d="M6 41 q4 -2 8 0 t8 0 M28 38 q4 -2 8 0 t8 0" stroke="#e8f6ff" stroke-width="1.2" fill="none"/>
      <path d="M4 30 Q24 14 44 30 L44 34 Q24 20 4 34 Z" fill="#a89070"/>
      <path d="M8 26 Q24 12 40 26" fill="none" stroke-width="1.4"/>
      <path d="M8 26 v-10 M40 26 v-10" stroke-width="1.6"/>
      <circle cx="8" cy="14" r="2.4" fill="#ffe08a"/><circle cx="40" cy="14" r="2.4" fill="#ffe08a"/>
      <circle class="story-building__ripple" cx="30" cy="39" r="2" fill="none" stroke="#e8f6ff" stroke-width="1.2"/>`, "Canal bridge"),

    // Sonya's room at the Kapernaumovs': a green house by the canal with a
    // single candle burning in the window.
    "sonya-apartment": () => wrap(`
      <path d="M8 44 V18 L24 7 L40 18 V44 Z" fill="#8cc79a"/>
      <path d="M5 19 L24 5 L43 19" fill="none" stroke-width="2.4"/>
      <rect x="13" y="23" width="8" height="8" fill="#ffd36a"/>
      <path d="M17 30 v-4" stroke="#f4efe6" stroke-width="1.6"/>
      <circle class="story-building__candle" cx="17" cy="25" r="1.2" fill="#ff8a2a" stroke="none"/>
      <rect x="28" y="23" width="7" height="7" fill="#6d8fb0"/>
      <rect x="27" y="34" width="7" height="10" fill="#6b4226"/>
      <rect x="2" y="44" width="44" height="3" fill="#4f9fd9" stroke="none"/>`, "Sonya’s home")
  };

  function createBuildingSvg(eventId) {
    const builder = BUILDINGS[eventId];
    return builder ? builder() : "";
  }

  globalScope.StoryBuildings = Object.freeze({
    createBuildingSvg
  });
})(window);
