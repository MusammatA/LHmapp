(function attachMapController(globalScope) {
  const DEFAULT_MAP_CENTER = Object.freeze([59.9311, 30.3609]);
  const DEFAULT_MAP_ZOOM = 12;
  const TILE_LAYER_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  const TILE_LAYER_ATTRIBUTION = "&copy; OpenStreetMap contributors";
  const STORY_MARKER_FOCUS_ZOOM = 15;
  const COMPACT_LABEL_MAX_ZOOM = 15;
  // Zoomed out this far, all St. Petersburg dots overlap; hide their labels.
  const HIDE_STORY_LABELS_BELOW_ZOOM = 10;
  const GLOBAL_MAP_MAX_ZOOM = 3;
  const STORY_MARKER_OPEN_DELAY_MS = 420;
  const STORY_MARKER_PULSE_MS = 1650;
  const STORY_PATH_PANE = "storyPathPane";
  const TRAVELER_PANE = "travelerPane";
  const BUILDING_PANE = "buildingPane";
  const DECOR_PANE = "decorPane";
  const ROAD_PANE = "roadPane";
  const RUSTLE_PANE = "rustlePane";
  const TOWN_PANE = "townPane";
  const SKY_PANE = "skyPane";
  // A Russian telega: a trotting horse under a painted duga (the wooden arch
  // over its collar) pulling a slatted wooden cart with spoked wheels and a
  // peasant driver holding the reins. Legs, wheels, head and tail animate in
  // CSS (.map-cart ...). Drawn facing right on a 72 x 44 grid.
  const CART_WHEEL = (cx, cy, r) => `<g class="map-cart__wheel" style="transform-origin:${cx}px ${cy}px">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#c99a62"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 1.8}" fill="none" stroke="#7a4f2a" stroke-width="0.9"/>
      <path d="M${cx - r + 1.5} ${cy} H${cx + r - 1.5} M${cx} ${cy - r + 1.5} V${cy + r - 1.5} M${cx - (r - 1.5) * 0.7} ${cy - (r - 1.5) * 0.7} L${cx + (r - 1.5) * 0.7} ${cy + (r - 1.5) * 0.7} M${cx + (r - 1.5) * 0.7} ${cy - (r - 1.5) * 0.7} L${cx - (r - 1.5) * 0.7} ${cy + (r - 1.5) * 0.7}" stroke="#7a4f2a" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="1.8" fill="#5a3a20"/>
    </g>`;
  const CART_SVG = `<svg viewBox="0 0 72 44" aria-hidden="true"><g stroke="#2a1c12" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">
    <!-- tail -->
    <path class="map-cart__tail" d="M45 21 C41 22 40 27 41 32 C42 29 43 26 45 24" fill="#5a3a22"/>
    <!-- far-side legs (darker) -->
    <g class="map-cart__leg map-cart__leg--back-far" style="transform-origin:48px 26px"><path d="M47 25 L46.5 37 L48.5 37 L49.5 26 Z" fill="#6b4428"/><rect x="45.8" y="36.5" width="3.4" height="2" rx="0.6" fill="#2a1c12"/></g>
    <g class="map-cart__leg map-cart__leg--front-far" style="transform-origin:61px 26px"><path d="M60 25 L59.5 37 L61.5 37 L62.5 26 Z" fill="#6b4428"/><rect x="58.8" y="36.5" width="3.4" height="2" rx="0.6" fill="#2a1c12"/></g>
    <!-- shafts from cart to collar -->
    <path d="M33 24 L58 22" stroke="#7a4f2a" stroke-width="1.6"/>
    <!-- cart bed with planks and slatted rails -->
    <path d="M3 20 H34 L32 28 H5 Z" fill="#a8743f"/>
    <path d="M4 23 H33 M4.6 25.5 H32.4" stroke="#7a4f2a" stroke-width="0.8"/>
    <path d="M4 20 V14 M10 20 V14 M16 20 V14 M22 20 V14 M28 20 V15 M3 14 H29" stroke="#8a5a32" stroke-width="1.2"/>
    <!-- a sack of goods in the back -->
    <path d="M6 20 C5 15 8 12 11 13 C14 12 16 15 15 20 Z" fill="#d9c48e"/>
    <path d="M9 13 l2 -2 l2 2" fill="none" stroke-width="1"/>
    <!-- driver: cap, coat, reins -->
    <path d="M22 20 C21 14 23 10 27 10 C30 10 31 14 30 20 Z" fill="#5c6f8a"/>
    <circle cx="26.5" cy="7.5" r="2.8" fill="#e6c9a6"/>
    <path d="M23.4 6.8 C23.6 3.8 29.4 3.8 29.6 6.8 Z" fill="#3a3a44"/>
    <path d="M23 6.8 H30.6" stroke-width="1.4"/>
    <path d="M28 13 L32 15.5" stroke="#5c6f8a" stroke-width="2.4"/>
    <path class="map-cart__reins" d="M32 15.5 Q48 13 64 14" fill="none" stroke="#5a3a22" stroke-width="0.8"/>
    <!-- wheels -->
    ${CART_WHEEL(10, 33, 8)}
    ${CART_WHEEL(28, 34, 6.5)}
    <!-- horse body and neck -->
    <path d="M45 20 C45 16 50 15 56 15.5 C60 15.5 62 17 62 21 C62 25 59 27 54 27 C49 27 45 25 45 20 Z" fill="#8a5a32"/>
    <!-- near-side legs -->
    <g class="map-cart__leg map-cart__leg--back-near" style="transform-origin:49px 25px"><path d="M48 24 L47.5 37 L49.8 37 L51 25 Z" fill="#8a5a32"/><rect x="46.8" y="36.5" width="3.6" height="2.2" rx="0.6" fill="#2a1c12"/></g>
    <g class="map-cart__leg map-cart__leg--front-near" style="transform-origin:59px 25px"><path d="M58 24 L57.5 37 L59.8 37 L61 25 Z" fill="#8a5a32"/><rect x="56.8" y="36.5" width="3.6" height="2.2" rx="0.6" fill="#2a1c12"/></g>
    <!-- head, mane, ears, collar -->
    <g class="map-cart__head" style="transform-origin:60px 18px">
      <path d="M58 19 C59 14 61 10 64 8 C67 7 70 9 70.5 12 C71 14 70 15.5 68 15.5 L66 15 C64 17 62 20 60 21 Z" fill="#8a5a32"/>
      <path d="M63 8.5 L63.5 5.5 L65.5 8" fill="#8a5a32"/>
      <path d="M58.5 18 C59 14 60.5 11 63 9 C61.5 12 61 15 61.5 18" fill="#3e2716"/>
      <circle cx="66.6" cy="10.8" r="0.8" fill="#2a1c12"/>
      <circle cx="69.6" cy="13.6" r="0.5" fill="#2a1c12"/>
    </g>
    <path d="M57 16 C56 19 57 22 59 23" fill="none" stroke="#c43a2c" stroke-width="2.6"/>
    <!-- painted duga arch over the collar, with a bell -->
    <path d="M55 22 C54 12 61 8 63 10 C61 10 58 13 58 22" fill="#c43a2c"/>
    <path d="M56 18 C56.5 14 59 11 61.5 10.4" fill="none" stroke="#f2cf5a" stroke-width="0.9" stroke-dasharray="1.5 1.5"/>
    <path d="M59.4 10.6 v2" stroke-width="0.9"/>
    <circle class="map-cart__bell" cx="59.4" cy="13.6" r="1.3" fill="#f2cf5a"/>
  </g></svg>`;
  const GULL_SVG = `<svg viewBox="0 0 34 20" aria-hidden="true"><g class="map-gull__wings" fill="none" stroke="#2a1c12" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8 Q9 1 17 10 Q25 1 32 8"/></g><ellipse cx="17" cy="11" rx="3" ry="2" fill="#ffffff" stroke="#2a1c12" stroke-width="1.2"/></svg>`;
  const BUILDING_ICON_SIZE = Object.freeze([44, 44]);
  // Building stands just above its dot so the coloured dot stays visible.
  const BUILDING_ICON_ANCHOR = Object.freeze([22, 50]);
  // Open water in the Gulf of Finland / Neva Bay and on the Neva.
  const WAVE_POSITIONS = Object.freeze([
    [59.955, 30.12], [59.93, 30.095], [59.975, 30.07], [59.905, 30.125],
    [59.945, 30.155], [59.92, 30.06], [59.99, 30.11], [59.89, 30.08],
    [59.9365, 30.297], [59.9415, 30.306], [59.957, 30.389]
  ]);
  const WHALE_POSITION = Object.freeze([59.94, 30.11]);
  const TOOLTIP_DIRECTIONS = Object.freeze(["top", "right", "left", "bottom"]);
  const ENABLE_PSYCHOLOGICAL_PATH = true;
  const ENABLE_PSYCHOLOGICAL_LEGEND = true;
  const ENABLE_PSYCHOLOGICAL_PHASE_LABELS = false;
  const KEEP_BASE_PATH_VISIBLE = true;
  const PSYCH_PHASE_LABEL_MAX_ZOOM = 13.2;
  const PSYCH_LEGEND_DESCRIPTION =
    "This map tracks Raskolnikov’s movement from isolation, through conflict and rupture, into separation, and finally toward confession.";
  const PSYCHOLOGY_PHASE_ORDER = Object.freeze([
    "isolation",
    "conflict",
    "rupture",
    "separation",
    "confession"
  ]);
  const PHASE_CLASS_NAMES = Object.freeze(
    PSYCHOLOGY_PHASE_ORDER.map((phaseName) => `phase-${phaseName}`)
  );
  const PHASE_LABEL_DEFINITIONS = Object.freeze([
    Object.freeze({ title: "Raskolnikov’s Tenement", label: "Isolation", phase: "isolation" }),
    Object.freeze({ title: "Tavern with Marmeladov", label: "Conflict", phase: "conflict" }),
    Object.freeze({ title: "Murder", label: "Rupture", phase: "rupture" }),
    Object.freeze({ title: "Police Station After Murder", label: "Separation", phase: "separation" }),
    Object.freeze({ title: "Sonya Confession", label: "Confession", phase: "confession" })
  ]);
  const PSYCHOLOGICAL_LEGEND_ITEMS = Object.freeze([
    Object.freeze({
      phase: "isolation",
      label: "Light Yellow",
      description: "Isolation and thought forming"
    }),
    Object.freeze({
      phase: "conflict",
      label: "Light Orange",
      description: "Conflict between empathy and theory"
    }),
    Object.freeze({
      phase: "rupture",
      label: "Light Red",
      description: "Murder / rupture"
    }),
    Object.freeze({
      phase: "separation",
      label: "Light Blue",
      description: "Separation after the crime"
    }),
    Object.freeze({
      phase: "confession",
      label: "White",
      description: "Confession"
    })
  ]);

  function createMarkerStyle(style) {
    return Object.freeze(style);
  }

  function createPathStyle(style) {
    return Object.freeze({
      ...style,
      lineCap: style.lineCap || "round",
      lineJoin: style.lineJoin || "round",
      className: "story-path-line",
      pane: STORY_PATH_PANE
    });
  }

  /* Psychological marker and path styles */
  const PSYCHOLOGY_PHASE_META = Object.freeze({
    isolation: Object.freeze({
      label: "Isolation",
      marker: Object.freeze({
        default: createMarkerStyle({
          radius: 8.1,
          color: "#fff4ad",
          weight: 3.2,
          fillColor: "#f0c53d",
          fillOpacity: 1,
          opacity: 1
        }),
        visited: createMarkerStyle({
          radius: 7.8,
          color: "#8b6f17",
          weight: 2.9,
          fillColor: "#7b5f14",
          fillOpacity: 0.58,
          opacity: 0.72
        }),
        active: createMarkerStyle({
          radius: 9.4,
          color: "#fff9cf",
          weight: 3.7,
          fillColor: "#ffd34a",
          fillOpacity: 1,
          opacity: 1
        }),
        hover: createMarkerStyle({
          radius: 8.6,
          color: "#fff5b8",
          weight: 3.4,
          fillColor: "#f8cb44",
          fillOpacity: 1,
          opacity: 1
        })
      }),
      path: Object.freeze({
        future: createPathStyle({
          color: "#a07318",
          weight: 2.7,
          opacity: 0.56,
          dashArray: "8 10"
        }),
        completed: createPathStyle({
          color: "#c7931a",
          weight: 3.2,
          opacity: 0.8,
          dashArray: "7 7"
        }),
        current: createPathStyle({
          color: "#e0aa1f",
          weight: 3.8,
          opacity: 0.96,
          dashArray: "5 6"
        })
      })
    }),
    conflict: Object.freeze({
      label: "Conflict",
      marker: Object.freeze({
        default: createMarkerStyle({
          radius: 8.3,
          color: "#ffe4a3",
          weight: 3.2,
          fillColor: "#ffb22e",
          fillOpacity: 1,
          opacity: 1,
          dashArray: "2 4"
        }),
        visited: createMarkerStyle({
          radius: 8,
          color: "#92560f",
          weight: 2.9,
          fillColor: "#7d4708",
          fillOpacity: 0.56,
          opacity: 0.72,
          dashArray: "2 4"
        }),
        active: createMarkerStyle({
          radius: 9.6,
          color: "#fff0c2",
          weight: 3.7,
          fillColor: "#ffc341",
          fillOpacity: 1,
          opacity: 1,
          dashArray: "2 4"
        }),
        hover: createMarkerStyle({
          radius: 8.8,
          color: "#ffe8ab",
          weight: 3.4,
          fillColor: "#ffbc35",
          fillOpacity: 1,
          opacity: 1,
          dashArray: "2 4"
        })
      }),
      path: Object.freeze({
        future: createPathStyle({
          color: "#b86d18",
          weight: 2.8,
          opacity: 0.6,
          dashArray: "7 8"
        }),
        completed: createPathStyle({
          color: "#db861b",
          weight: 3.3,
          opacity: 0.84,
          dashArray: "5 6"
        }),
        current: createPathStyle({
          color: "#f5a52a",
          weight: 3.85,
          opacity: 0.98,
          dashArray: "4 5"
        })
      })
    }),
    authorization: Object.freeze({
      label: "Self-Authorization",
      marker: Object.freeze({
        default: createMarkerStyle({
          radius: 8.5,
          color: "#ffc39a",
          weight: 3.3,
          fillColor: "#ff6d32",
          fillOpacity: 0.98,
          opacity: 1,
          dashArray: "5 4"
        }),
        visited: createMarkerStyle({
          radius: 8.1,
          color: "#8f3b18",
          weight: 3,
          fillColor: "#722d11",
          fillOpacity: 0.56,
          opacity: 0.72,
          dashArray: "5 4"
        }),
        active: createMarkerStyle({
          radius: 9.9,
          color: "#ffd2b4",
          weight: 3.8,
          fillColor: "#ff7a3a",
          fillOpacity: 0.98,
          opacity: 1,
          dashArray: "5 4"
        }),
        hover: createMarkerStyle({
          radius: 9,
          color: "#ffc6a0",
          weight: 3.5,
          fillColor: "#ff7136",
          fillOpacity: 0.98,
          opacity: 1,
          dashArray: "5 4"
        })
      }),
      path: Object.freeze({
        future: createPathStyle({
          color: "#a54023",
          weight: 2.8,
          opacity: 0.62,
          dashArray: "6 7"
        }),
        completed: createPathStyle({
          color: "#cf4f28",
          weight: 3.35,
          opacity: 0.84,
          dashArray: "4 5"
        }),
        current: createPathStyle({
          color: "#ef6330",
          weight: 4,
          opacity: 0.98,
          dashArray: "3 4"
        })
      })
    }),
    rupture: Object.freeze({
      label: "Rupture",
      marker: Object.freeze({
        default: createMarkerStyle({
          radius: 9.6,
          color: "#ffb4b4",
          weight: 3.8,
          fillColor: "#ff2327",
          fillOpacity: 1,
          opacity: 1,
          dashArray: "1 5"
        }),
        visited: createMarkerStyle({
          radius: 9.2,
          color: "#8a1216",
          weight: 3.4,
          fillColor: "#700d11",
          fillOpacity: 0.58,
          opacity: 0.74,
          dashArray: "1 5"
        }),
        active: createMarkerStyle({
          radius: 10.9,
          color: "#ffd4d4",
          weight: 4.3,
          fillColor: "#ff2e33",
          fillOpacity: 1,
          opacity: 1,
          dashArray: "1 5"
        }),
        hover: createMarkerStyle({
          radius: 10,
          color: "#ffc0c0",
          weight: 4,
          fillColor: "#ff272c",
          fillOpacity: 1,
          opacity: 1,
          dashArray: "1 5"
        })
      }),
      path: Object.freeze({
        future: createPathStyle({
          color: "#86191b",
          weight: 3.1,
          opacity: 0.66,
          dashArray: "3 6",
          lineCap: "square"
        }),
        completed: createPathStyle({
          color: "#bf1e21",
          weight: 3.75,
          opacity: 0.9,
          dashArray: "2 5",
          lineCap: "square"
        }),
        current: createPathStyle({
          color: "#ff2327",
          weight: 4.5,
          opacity: 1,
          dashArray: "2 3",
          lineCap: "square"
        })
      })
    }),
    separation: Object.freeze({
      label: "Separation",
      marker: Object.freeze({
        default: createMarkerStyle({
          radius: 8.5,
          color: "#c1ddff",
          weight: 3.2,
          fillColor: "#2590ff",
          fillOpacity: 1,
          opacity: 1
        }),
        visited: createMarkerStyle({
          radius: 8.1,
          color: "#164f8f",
          weight: 2.9,
          fillColor: "#123f74",
          fillOpacity: 0.54,
          opacity: 0.7
        }),
        active: createMarkerStyle({
          radius: 9.6,
          color: "#d4ecff",
          weight: 3.7,
          fillColor: "#3fa1ff",
          fillOpacity: 1,
          opacity: 1
        }),
        hover: createMarkerStyle({
          radius: 8.9,
          color: "#c8e5ff",
          weight: 3.4,
          fillColor: "#2f98ff",
          fillOpacity: 1,
          opacity: 1
        })
      }),
      path: Object.freeze({
        future: createPathStyle({
          color: "#1c64b4",
          weight: 2.5,
          opacity: 0.56,
          dashArray: "10 10"
        }),
        completed: createPathStyle({
          color: "#2b83dd",
          weight: 2.95,
          opacity: 0.8,
          dashArray: "8 8"
        }),
        current: createPathStyle({
          color: "#48a3ff",
          weight: 3.45,
          opacity: 0.98,
          dashArray: "6 6"
        })
      })
    }),
    numbness: Object.freeze({
      label: "Numbness",
      marker: Object.freeze({
        default: createMarkerStyle({
          radius: 8.1,
          color: "#bdd6ee",
          weight: 3,
          fillColor: "#6f95bc",
          fillOpacity: 0.96,
          opacity: 0.98,
          dashArray: "3 6"
        }),
        visited: createMarkerStyle({
          radius: 7.8,
          color: "#4e6884",
          weight: 2.7,
          fillColor: "#3e536c",
          fillOpacity: 0.5,
          opacity: 0.66,
          dashArray: "3 6"
        }),
        active: createMarkerStyle({
          radius: 9.1,
          color: "#dbe9f7",
          weight: 3.5,
          fillColor: "#82a8d0",
          fillOpacity: 0.98,
          opacity: 0.92,
          dashArray: "3 6"
        }),
        hover: createMarkerStyle({
          radius: 8.5,
          color: "#cde1f4",
          weight: 3.2,
          fillColor: "#769ec6",
          fillOpacity: 0.96,
          opacity: 0.88,
          dashArray: "3 6"
        })
      }),
      path: Object.freeze({
        future: createPathStyle({
          color: "#537194",
          weight: 2.35,
          opacity: 0.5,
          dashArray: "5 10"
        }),
        completed: createPathStyle({
          color: "#6f90b5",
          weight: 2.7,
          opacity: 0.74,
          dashArray: "4 8"
        }),
        current: createPathStyle({
          color: "#8eb4de",
          weight: 3.1,
          opacity: 0.94,
          dashArray: "3 7"
        })
      })
    }),
    confession: Object.freeze({
      label: "Confession",
      marker: Object.freeze({
        default: createMarkerStyle({
          radius: 8.6,
          color: "#fff0b9",
          weight: 3.2,
          fillColor: "#e1b53c",
          fillOpacity: 0.98,
          opacity: 1
        }),
        visited: createMarkerStyle({
          radius: 8.2,
          color: "#7f6217",
          weight: 2.9,
          fillColor: "#6d5211",
          fillOpacity: 0.56,
          opacity: 0.72
        }),
        active: createMarkerStyle({
          radius: 9.7,
          color: "#fff6d0",
          weight: 3.8,
          fillColor: "#f1c84c",
          fillOpacity: 1,
          opacity: 1
        }),
        hover: createMarkerStyle({
          radius: 9,
          color: "#fff2bf",
          weight: 3.5,
          fillColor: "#ebbf43",
          fillOpacity: 1,
          opacity: 1
        })
      }),
      path: Object.freeze({
        future: createPathStyle({
          color: "#987626",
          weight: 2.6,
          opacity: 0.58,
          dashArray: "12 7"
        }),
        completed: createPathStyle({
          color: "#c59a30",
          weight: 3.25,
          opacity: 0.84,
          dashArray: "10 5"
        }),
        current: createPathStyle({
          color: "#e4b940",
          weight: 3.8,
          opacity: 0.98
        })
      })
    })
  });

  const PIN_ICON_SIZE = Object.freeze([36, 48]);
  // Figure is 60x100 units drawn at 36x60px; anchored so it stands just to
  // the left of the story dot with its feet level with the dot.
  const TRAVELER_ICON_SIZE = Object.freeze([36, 60]);
  const TRAVELER_ICON_ANCHOR = Object.freeze([60, 54]);
  const PIN_ICON_ANCHOR = Object.freeze([18, 44]);

  function toLatLng(location) {
    return [location.lat, location.lng];
  }

  // Map dots use the same colours as the Abstract Map, with a darker outline
  // of the same hue so light dots stay visible on the white basemap.
  const ABSTRACT_DOT_COLORS = Object.freeze({
    isolation: Object.freeze({ fill: "#fff3b0", outline: "#a68a1f" }),
    conflict: Object.freeze({ fill: "#ffd3a5", outline: "#b8691f" }),
    authorization: Object.freeze({ fill: "#ffd3a5", outline: "#b8691f" }),
    rupture: Object.freeze({ fill: "#ffb3b3", outline: "#b33a3a" }),
    separation: Object.freeze({ fill: "#bfdfff", outline: "#3f78b3" }),
    numbness: Object.freeze({ fill: "#bfdfff", outline: "#3f78b3" }),
    confession: Object.freeze({ fill: "#ffffff", outline: "#6b6b6b" }),
    connection: Object.freeze({ fill: "#ffffff", outline: "#6b6b6b" })
  });

  function getStoryDotStyle(phaseName, state) {
    const baseStyle = getPsychologyPhaseMeta(phaseName).marker[state]
      || getPsychologyPhaseMeta(phaseName).marker.default;
    const colors = ABSTRACT_DOT_COLORS[phaseName] || ABSTRACT_DOT_COLORS.isolation;

    return {
      ...baseStyle,
      fillColor: colors.fill,
      color: state === "active" ? "#2a1c12" : colors.outline,
      weight: state === "active" ? 3.4 : 2.4,
      fillOpacity: state === "visited" ? 0.6 : 1,
      opacity: state === "visited" ? 0.7 : 1
    };
  }

  function getPsychologyPhaseMeta(phaseName) {
    return PSYCHOLOGY_PHASE_META[phaseName] || PSYCHOLOGY_PHASE_META.isolation;
  }

  function syncPhaseClassName(element, phaseName) {
    if (!element || !element.classList) {
      return;
    }

    element.classList.remove(...PHASE_CLASS_NAMES);

    if (phaseName) {
      element.classList.add(`phase-${phaseName}`);
    }
  }

  function createTooltipContent(location) {
    const wrapper = document.createElement("span");
    wrapper.className = "location-label__content";

    if (Array.isArray(location.slideIndices) && location.slideIndices.length) {
      const indices = document.createElement("span");
      indices.className = "location-label__indices";

      location.slideIndices.forEach((slideNumber) => {
        const badge = document.createElement("span");
        badge.className = "location-label__index";
        badge.textContent = slideNumber;
        indices.append(badge);
      });

      wrapper.append(indices);
    }

    const text = document.createElement("span");
    text.className = "location-label__text";
    text.textContent = location.label;
    wrapper.append(text);

    return wrapper;
  }

  function createStoryMarkerRecord(location, marker) {
    return {
      location,
      marker,
      markerElement: null,
      tooltipElement: null,
      currentPhase: location.psychologyPhase || "isolation",
      isHovered: false,
      isPulsing: false,
      pulseTimerId: null
    };
  }

  function createAuxiliaryMarkerRecord(location, marker) {
    return {
      location,
      marker,
      markerElement: null,
      markerInnerElement: null,
      tooltipElement: null,
      selectionKey: `${location.markerType || "aux"}::${location.label}::${location.lat}::${location.lng}`,
      isHovered: false
    };
  }

  class SceneMapController {
    constructor(elements) {
      this.mapElement = elements.mapElement;
      this.placeholderElement = elements.placeholderElement;
      this.placeholderTitleElement = elements.placeholderTitleElement;
      this.placeholderCopyElement = elements.placeholderCopyElement;

      this.map = null;
      this.tileLayer = null;
      this.markers = [];
      this.locations = [];
      this.storyEvents = [];
      this.interactionEnabled = true;
      this.locationSelectHandler = null;
      this.locationSelectTimer = null;
      this.storyMarkerRecords = [];
      this.storyMarkerBySlideIndex = new Map();
      this.visitedStorySlides = new Set();
      this.activeStorySlideIndex = null;
      this.auxiliaryMarkerRecords = [];
      this.auxiliaryMarkerByKey = new Map();
      this.activeAuxiliaryMarkerKey = null;
      this.storyPathVisible = false;
      this.storyPathSegments = [];
      this.psychLegendControl = null;
      this.psychLegendElement = null;
      this.psychLegendToggleElement = null;
      this.psychPhaseLabelMarkers = [];
    }

    async initialize({ locations, storyEvents = [], interactive = true }) {
      this.locations = locations.slice();
      this.storyEvents = Array.isArray(storyEvents) ? storyEvents.slice() : [];
      this.interactionEnabled = interactive;

      if (!globalScope.L) {
        this.showPlaceholder(
          "Leaflet could not load.",
          "Check your internet connection or the Leaflet CDN link in index.html."
        );
        return false;
      }

      try {
        this.buildMap();
        this.hidePlaceholder();
        return true;
      } catch (error) {
        this.showPlaceholder("OpenStreetMap could not load.", error.message);
        return false;
      }
    }

    buildMap() {
      if (this.map) {
        return;
      }

      this.map = globalScope.L.map(this.mapElement, {
        center: DEFAULT_MAP_CENTER,
        zoom: DEFAULT_MAP_ZOOM,
        zoomControl: true,
        attributionControl: true
      });

      this.tileLayer = globalScope.L.tileLayer(TILE_LAYER_URL, {
        attribution: TILE_LAYER_ATTRIBUTION,
        // Lets the page read tile colours (OpenStreetMap allows this) so the
        // cursor effect knows whether it is over land or water.
        crossOrigin: "anonymous",
        maxZoom: 19
      }).addTo(this.map);

      this.ensureStoryPathPane();
      this.setInteractivity(this.interactionEnabled);
      this.initGrassRustle();

      const bounds = [];

      this.locations.forEach((location, index) => {
        const marker = this.createMarker(location);
        const isStoryLocation = Array.isArray(location.slideIndices) && location.slideIndices.length > 0;
        const isAuxiliaryMarker = !isStoryLocation;
        const markerLabelClass = isStoryLocation
          ? "location-label location-label--interactive location-label--story"
          : "location-label location-label--interactive location-label--auxiliary";

        if (location.showTooltip !== false && location.label) {
          marker.bindTooltip(createTooltipContent(location), {
            permanent: true,
            interactive: true,
            direction: this.getTooltipDirection(location, index),
            offset: this.getTooltipOffset(location, index),
            className: markerLabelClass
          });
        }

        if (isStoryLocation) {
          const record = createStoryMarkerRecord(location, marker);
          this.storyMarkerRecords.push(record);

          location.slideIndices.forEach((slideNumber) => {
            this.storyMarkerBySlideIndex.set(slideNumber, record);
          });

          marker.on("click", () => {
            this.handleLocationSelection(location);
          });
          marker.on("mouseover", () => {
            record.isHovered = true;
            this.applyStoryMarkerVisualState(record);
          });
          marker.on("mouseout", () => {
            record.isHovered = false;
            this.applyStoryMarkerVisualState(record);
          });

          const tooltip = marker.getTooltip();

          if (tooltip) {
            tooltip.on("click", () => {
              this.handleLocationSelection(location);
            });
          }

          this.deferStoryMarkerElementSync(record);
          this.addStoryBuilding(location);
        } else if (isAuxiliaryMarker) {
          const record = createAuxiliaryMarkerRecord(location, marker);
          this.auxiliaryMarkerRecords.push(record);
          this.auxiliaryMarkerByKey.set(record.selectionKey, record);

          marker.on("click", () => {
            this.handleAuxiliaryLocationSelection(location);
          });
          marker.on("mouseover", () => {
            record.isHovered = true;
            this.applyAuxiliaryMarkerVisualState(record);
          });
          marker.on("mouseout", () => {
            record.isHovered = false;
            this.applyAuxiliaryMarkerVisualState(record);
          });

          const tooltip = marker.getTooltip();

          if (tooltip) {
            tooltip.on("click", () => {
              this.handleAuxiliaryLocationSelection(location);
            });
          }

          this.deferAuxiliaryMarkerElementSync(record);
        }

        this.markers.push(marker);

        if (location.includeInInitialBounds !== false) {
          bounds.push(toLatLng(location));
        }
      });

      this.renderDirtRoad();
      this.renderPsychologicalPath();
      this.addWaterDecorations();
      this.startTownLife();
      this.initPsychMapLegend();
      this.initPsychPhaseLabels();

      this.map.on("zoomend", () => {
        this.updatePsychPhaseLabelVisibility();
        this.updateLabelDensity();
      });
      this.updateLabelDensity();

      const initialBounds = bounds.length
        ? bounds
        : this.locations.map(toLatLng);

      if (initialBounds.length) {
        this.map.fitBounds(initialBounds, {
          padding: [48, 48],
          maxZoom: 12
        });
      }
    }

    // When zoomed out, story labels shrink to their number badge so they stop
    // overlapping; hovering (or zooming in) shows the full place name.
    updateLabelDensity() {
      if (!this.map || !this.mapElement) {
        return;
      }

      const zoom = this.map.getZoom();
      const isCompact = zoom < COMPACT_LABEL_MAX_ZOOM;
      const isHidden = zoom < HIDE_STORY_LABELS_BELOW_ZOOM;
      const changed = isCompact !== this.labelsCompact || isHidden !== this.labelsHidden;

      this.labelsCompact = isCompact;
      this.labelsHidden = isHidden;
      this.mapElement.classList.toggle("is-labels-compact", isCompact);
      this.mapElement.classList.toggle("is-labels-hidden", isHidden);

      // Labels change size when they switch between number-only and full
      // names. Leaflet positions a label using its size, so re-place every
      // label after the switch; otherwise left/top labels drift far away.
      if (changed) {
        this.markers.forEach((marker) => {
          const tooltip = marker.getTooltip();

          if (tooltip && marker.isTooltipOpen()) {
            tooltip.update();
          }
        });
      }
    }

    // Fairy-tale meadow: as the cursor moves over land, little clumps of grass
    // spring up and sway around it, leaning the way the cursor is moving; over
    // water it leaves ripples instead.
    initGrassRustle() {
      const prefersReducedMotion = globalScope.matchMedia
        && globalScope.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const hasFinePointer = globalScope.matchMedia
        && globalScope.matchMedia("(pointer: fine)").matches;

      if (prefersReducedMotion || !hasFinePointer) {
        return;
      }

      const pane = this.map.createPane(RUSTLE_PANE);
      pane.style.zIndex = "370";
      pane.style.pointerEvents = "none";

      const tileCanvases = new WeakMap();
      let lastSpawn = null;
      let activeCount = 0;

      const sampleTile = (clientX, clientY) => {
        const tile = document.elementsFromPoint(clientX, clientY)
          .find((element) => element.classList && element.classList.contains("leaflet-tile"));

        if (!tile || !tile.complete || !tile.naturalWidth) {
          return null;
        }

        try {
          let canvas = tileCanvases.get(tile);

          if (!canvas || canvas.dataset.src !== tile.src) {
            canvas = document.createElement("canvas");
            canvas.width = tile.naturalWidth;
            canvas.height = tile.naturalHeight;
            canvas.dataset.src = tile.src;
            canvas.getContext("2d", { willReadFrequently: true }).drawImage(tile, 0, 0);
            tileCanvases.set(tile, canvas);
          }

          const rect = tile.getBoundingClientRect();
          const x = Math.floor(((clientX - rect.left) / rect.width) * canvas.width);
          const y = Math.floor(((clientY - rect.top) / rect.height) * canvas.height);
          const [r, g, b] = canvas.getContext("2d").getImageData(x, y, 1, 1).data;
          return { r, g, b };
        } catch (error) {
          return null;
        }
      };

      const spawn = (layerPoint, kind, lean) => {
        if (activeCount > 36) {
          return;
        }

        const element = document.createElement("div");
        element.className = kind === "water" ? "meadow-ripple" : "meadow-grass";
        element.style.setProperty("--lean", `${lean}deg`);
        element.style.setProperty("--grass-scale", String(0.8 + Math.random() * 0.6));
        element.innerHTML = kind === "water"
          ? '<svg viewBox="0 0 40 20" aria-hidden="true"><ellipse cx="20" cy="10" rx="16" ry="6" fill="none" stroke="#e8f6ff" stroke-width="2"/></svg>'
          : `<svg viewBox="0 0 30 30" aria-hidden="true"><g stroke="#2f7a32" stroke-width="2" stroke-linecap="round" fill="none"><path d="M15 29 Q13 18 8 12"/><path d="M15 29 Q15 16 15 7"/><path d="M15 29 Q17 18 22 12"/><path d="M15 29 Q11 22 5 20"/><path d="M15 29 Q19 22 25 20"/></g>${Math.random() < 0.35 ? '<circle cx="15" cy="6" r="2.4" fill="#ffffff" stroke="#c9a227" stroke-width="0.8"/>' : ""}</svg>`;
        globalScope.L.DomUtil.setPosition(element, layerPoint.add([
          Math.round((Math.random() - 0.5) * 18),
          Math.round((Math.random() - 0.5) * 12)
        ]));
        pane.append(element);
        activeCount += 1;
        element.addEventListener("animationend", () => {
          element.remove();
          activeCount -= 1;
        }, { once: true });
      };

      this.map.on("mousemove", (event) => {
        const point = event.containerPoint;

        if (lastSpawn && point.distanceTo(lastSpawn) < 22) {
          return;
        }

        const dx = lastSpawn ? point.x - lastSpawn.x : 0;
        lastSpawn = point;

        const pixel = sampleTile(event.originalEvent.clientX, event.originalEvent.clientY);
        const isWater = pixel && pixel.b - pixel.r > 30 && pixel.b > 180;
        const lean = Math.max(-28, Math.min(28, dx * 0.9));

        spawn(event.layerPoint, isWater ? "water" : "grass", lean);
      });

      this.map.on("mouseout", () => {
        lastSpawn = null;
      });
    }

    // A cartoon building sitting just above each story dot, drawn from the
    // novel's description of the place. Clicking it opens that scene.
    addStoryBuilding(location) {
      if (!globalScope.StoryBuildings) {
        return;
      }

      const firstSlide = Array.isArray(location.slideIndices) ? location.slideIndices[0] : null;
      const storyEvent = Number.isInteger(firstSlide) ? this.storyEvents[firstSlide - 1] : null;
      const svg = storyEvent ? globalScope.StoryBuildings.createBuildingSvg(storyEvent.id) : "";

      if (!svg) {
        return;
      }

      const building = globalScope.L.marker(toLatLng(location), {
        icon: globalScope.L.divIcon({
          className: "map-building",
          html: svg,
          iconSize: BUILDING_ICON_SIZE,
          iconAnchor: BUILDING_ICON_ANCHOR
        }),
        keyboard: false,
        title: location.label,
        pane: this.ensureBuildingPane()
      }).addTo(this.map);

      building.on("click", () => this.handleLocationSelection(location));
      this.buildingMarkers = this.buildingMarkers || [];
      this.buildingMarkers.push(building);
      this.buildingRecords = this.buildingRecords || [];
      this.buildingRecords.push({ marker: building, slideIndices: location.slideIndices, discovered: false });
    }

    // Buildings start "locked" (greyed, with a ? sign) and pop into colour
    // with a puff of dust once the reader has visited that point.
    findBuildingRecord(slideNumber) {
      return (this.buildingRecords || []).find((record) => record.slideIndices.includes(slideNumber)) || null;
    }

    applyDiscoveredBuildings(slideNumbers) {
      const discovered = new Set(slideNumbers);

      (this.buildingRecords || []).forEach((record) => {
        record.discovered = record.slideIndices.some((slideNumber) => discovered.has(slideNumber));
        const element = record.marker.getElement();

        if (element) {
          element.classList.toggle("is-locked", !record.discovered);
        }
      });
    }

    setBuildingDiscovered(slideNumber, { animate = false } = {}) {
      const record = this.findBuildingRecord(slideNumber);

      if (!record || record.discovered) {
        return;
      }

      record.discovered = true;

      if (animate) {
        // Played when the reader returns to the map so they can see it.
        this.pendingBuildingReveals = this.pendingBuildingReveals || [];
        this.pendingBuildingReveals.push(record);
        return;
      }

      const element = record.marker.getElement();

      if (element) {
        element.classList.remove("is-locked");
      }
    }

    flushBuildingReveals() {
      const records = this.pendingBuildingReveals || [];
      this.pendingBuildingReveals = [];

      records.forEach((record, index) => {
        globalScope.setTimeout(() => {
          const element = record.marker.getElement();

          if (!element) {
            return;
          }

          element.classList.remove("is-locked");
          element.classList.add("is-revealing");
          globalScope.setTimeout(() => element.classList.remove("is-revealing"), 1400);
        }, 300 + index * 350);
      });
    }

    // Scenes at dusk dim the map and light the windows.
    updateTimeOfDay(slideNumber) {
      const storyEvent = this.storyEvents[slideNumber - 1];

      if (this.mapElement && storyEvent) {
        this.mapElement.classList.toggle("is-dusk", storyEvent.timeOfDay === "dusk");
      }
    }

    // Townsfolk: now and then a horse cart trundles along the story road, and
    // a gull flies over the Neva.
    startTownLife() {
      const prefersReducedMotion = globalScope.matchMedia
        && globalScope.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion || !this.map || this.storyEvents.length < 2) {
        return;
      }

      if (!this.map.getPane(TOWN_PANE)) {
        const pane = this.map.createPane(TOWN_PANE);
        pane.style.zIndex = "395";
        pane.style.pointerEvents = "none";
      }

      if (!this.map.getPane(SKY_PANE)) {
        const pane = this.map.createPane(SKY_PANE);
        pane.style.zIndex = "640";
        pane.style.pointerEvents = "none";
      }

      const scheduleCart = (delay) => globalScope.setTimeout(() => {
        const start = Math.floor(Math.random() * (this.storyEvents.length - 1));
        const from = toLatLng(this.storyEvents[start]);
        const to = toLatLng(this.storyEvents[start + 1]);
        this.animateTraveller(from, to, "map-cart", CART_SVG, [72, 44], [36, 40], TOWN_PANE, 30);
        scheduleCart(30000 + Math.random() * 25000);
      }, delay);

      const scheduleGull = (delay) => globalScope.setTimeout(() => {
        const westToEast = Math.random() < 0.5;
        const from = westToEast ? [59.948, 30.2] : [59.952, 30.4];
        const to = westToEast ? [59.952, 30.4] : [59.948, 30.2];
        this.animateTraveller(from, to, "map-gull", GULL_SVG, [34, 20], [17, 10], SKY_PANE, 70);
        scheduleGull(25000 + Math.random() * 20000);
      }, delay);

      scheduleCart(8000);
      scheduleGull(14000);
    }

    // Moves a little sprite from one place to another at a steady speed
    // (pixels per second at the current zoom), facing its direction of travel.
    animateTraveller(from, to, className, svg, iconSize, iconAnchor, pane, speed) {
      const fromPoint = this.map.latLngToLayerPoint(from);
      const toPoint = this.map.latLngToLayerPoint(to);
      const durationMs = Math.max(4000, (fromPoint.distanceTo(toPoint) / speed) * 1000);
      const facingLeft = toPoint.x < fromPoint.x;
      const marker = globalScope.L.marker(from, {
        icon: globalScope.L.divIcon({
          className: `${className}${facingLeft ? " is-facing-left" : ""}`,
          html: svg,
          iconSize,
          iconAnchor
        }),
        interactive: false,
        keyboard: false,
        pane
      }).addTo(this.map);
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        marker.setLatLng([
          from[0] + (to[0] - from[0]) * progress,
          from[1] + (to[1] - from[1]) * progress
        ]);

        if (progress < 1) {
          globalScope.requestAnimationFrame(step);
        } else {
          marker.remove();
        }
      };

      globalScope.requestAnimationFrame(step);
    }

    ensureBuildingPane() {
      if (!this.map.getPane(BUILDING_PANE)) {
        const pane = this.map.createPane(BUILDING_PANE);
        pane.style.zIndex = "590";
      }

      return BUILDING_PANE;
    }

    // A dirt road that winds through every story point in reading order.
    renderDirtRoad() {
      if (!this.map || !this.storyEvents.length || this.dirtRoadLayers) {
        return;
      }

      if (!this.map.getPane(ROAD_PANE)) {
        const pane = this.map.createPane(ROAD_PANE);
        pane.style.zIndex = "380";
        pane.style.pointerEvents = "none";
      }

      const points = this.storyEvents.map(toLatLng);
      const roadLine = (style) => globalScope.L.polyline(points, {
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
        pane: ROAD_PANE,
        ...style
      }).addTo(this.map);

      // Layered so the story road reads clearly against the tan streets:
      // pale halo, dark ink edge, rich brown surface, cream centre dashes.
      const halo = roadLine({ color: "#fff8e6", weight: 17, opacity: 0.85 });
      const edge = roadLine({ color: "#2a1c12", weight: 12, opacity: 1 });
      const surface = roadLine({ color: "#b5652b", weight: 8, opacity: 1 });
      const ruts = roadLine({ color: "#fff1cf", weight: 2, opacity: 0.95, dashArray: "6 9", lineCap: "butt" });

      this.dirtRoadLayers = [halo, edge, surface, ruts];
    }

    // Animated waves on the gulf and the Neva, plus a whale in Neva Bay that
    // surfaces every couple of minutes to spout or splash its tail.
    addWaterDecorations() {
      if (!this.map || this.waterDecorations) {
        return;
      }

      if (!this.map.getPane(DECOR_PANE)) {
        const pane = this.map.createPane(DECOR_PANE);
        pane.style.zIndex = "350";
        pane.style.pointerEvents = "none";
      }

      this.waterDecorations = WAVE_POSITIONS.map((latLng, index) => globalScope.L.marker(latLng, {
        icon: globalScope.L.divIcon({
          className: "map-wave",
          html: `<svg viewBox="0 0 40 16" aria-hidden="true" style="animation-delay:${(index % 4) * -0.7}s"><path d="M2 10 q4.5 -6 9 0 t9 0 t9 0 t9 0" fill="none" stroke="#f2fbff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
          iconSize: [40, 16],
          iconAnchor: [20, 8]
        }),
        interactive: false,
        keyboard: false,
        pane: DECOR_PANE
      }).addTo(this.map));

      const whale = globalScope.L.marker(WHALE_POSITION, {
        icon: globalScope.L.divIcon({
          className: "map-whale",
          html: `<div class="whale" aria-hidden="true">
            <div class="whale__body">
              <svg viewBox="0 0 80 50">
                <g class="whale__spout">
                  <path d="M40 18 C38 8 30 6 28 2 M40 18 C40 8 40 4 40 0 M40 18 C42 8 50 6 52 2" fill="none" stroke="#e8f6ff" stroke-width="3" stroke-linecap="round"/>
                  <circle cx="28" cy="3" r="2.5" fill="#e8f6ff"/><circle cx="52" cy="3" r="2.5" fill="#e8f6ff"/><circle cx="40" cy="1" r="2.5" fill="#e8f6ff"/>
                </g>
                <path d="M14 40 Q14 20 40 20 Q66 20 68 36 L74 30 L76 42 L66 42 Q60 48 40 48 Q14 48 14 40 Z" fill="#3c6fa3" stroke="#1d3550" stroke-width="2.2" stroke-linejoin="round"/>
                <path d="M18 42 Q40 50 64 42" fill="#cfe3f3" stroke="#1d3550" stroke-width="1.6"/>
                <circle cx="26" cy="32" r="2.2" fill="#1d3550"/>
                <circle cx="25.3" cy="31.3" r="0.7" fill="#ffffff"/>
              </svg>
            </div>
            <div class="whale__tail">
              <svg viewBox="0 0 60 50"><path d="M30 48 Q28 30 30 22 Q20 24 8 12 Q22 12 30 18 Q38 12 52 12 Q40 24 30 22" fill="#3c6fa3" stroke="#1d3550" stroke-width="2.2" stroke-linejoin="round"/>
              <circle class="whale__drop" cx="14" cy="8" r="2.4" fill="#e8f6ff"/><circle class="whale__drop" cx="46" cy="6" r="2.4" fill="#e8f6ff"/><circle class="whale__drop" cx="30" cy="4" r="2" fill="#e8f6ff"/></svg>
            </div>
            <div class="whale__splash"></div>
          </div>`,
          iconSize: [80, 60],
          iconAnchor: [40, 50]
        }),
        interactive: false,
        keyboard: false,
        pane: DECOR_PANE
      }).addTo(this.map);

      this.waterDecorations.push(whale);
      this.scheduleWhale(whale, 4000);
    }

    scheduleWhale(whale, delayMs) {
      globalScope.setTimeout(() => {
        const element = whale.getElement();
        const whaleElement = element ? element.querySelector(".whale") : null;

        if (whaleElement) {
          const move = Math.random() < 0.5 ? "is-spouting" : "is-splashing";
          whaleElement.classList.remove("is-spouting", "is-splashing");
          void whaleElement.offsetWidth;
          whaleElement.classList.add(move);
          globalScope.dispatchEvent(new CustomEvent("whale:surface"));
          globalScope.setTimeout(() => whaleElement.classList.remove(move), 5200);
        }

        // Next appearance in roughly 25 to 45 seconds.
        this.scheduleWhale(whale, 25000 + Math.random() * 20000);
      }, delayMs);
    }

    // The traveler gets its own layer above the place labels (Leaflet's
    // tooltip layer is 650), so labels can never cover him.
    ensureTravelerPane() {
      if (!this.map.getPane(TRAVELER_PANE)) {
        const pane = this.map.createPane(TRAVELER_PANE);
        pane.style.zIndex = "660";
        pane.style.pointerEvents = "none";
      }

      return TRAVELER_PANE;
    }

    ensureStoryPathPane() {
      if (!this.map) {
        return;
      }

      if (!this.map.getPane(STORY_PATH_PANE)) {
        this.map.createPane(STORY_PATH_PANE);
      }

      const pane = this.map.getPane(STORY_PATH_PANE);

      if (pane) {
        pane.style.zIndex = "360";
        pane.style.pointerEvents = "none";
      }
    }

    createMarker(location) {
      if (location.markerType === "story") {
        const phaseName = location.psychologyPhase || "isolation";
        return globalScope.L.circleMarker(toLatLng(location), {
          ...getStoryDotStyle(phaseName, "default"),
          className: "story-marker-dot"
        }).addTo(this.map);
      }

      return globalScope.L.marker(toLatLng(location), {
        icon: this.createMarkerIcon(location)
      }).addTo(this.map);
    }

    createMarkerIcon(location) {
      switch (location.markerType) {
        case "institution":
          return globalScope.L.divIcon({
            className: "map-marker-icon map-marker-icon--institution",
            html:
              '<span class="map-marker map-marker--red-pin"><svg viewBox="0 0 36 48" aria-hidden="true" focusable="false"><path d="M18 1.5C8.9 1.5 1.5 8.8 1.5 17.9c0 11.8 14.2 26.6 15.4 27.8a1.5 1.5 0 0 0 2.2 0c1.2-1.2 15.4-16 15.4-27.8C34.5 8.8 27.1 1.5 18 1.5Z" fill="#e0282e" stroke="#8f1418" stroke-width="2"/><circle cx="18" cy="17.5" r="6" fill="#ffffff"/></svg></span>',
            iconSize: PIN_ICON_SIZE,
            iconAnchor: PIN_ICON_ANCHOR
          });
        case "city":
          return globalScope.L.divIcon({
            className: "map-marker-icon map-marker-icon--city",
            html:
              '<span class="map-marker map-marker--pin map-marker--city"><span class="map-marker__pin-core"></span><span class="map-marker__pin-glyph"><span class="map-marker__city-dot"></span></span></span>',
            iconSize: PIN_ICON_SIZE,
            iconAnchor: PIN_ICON_ANCHOR
          });
        default:
          return globalScope.L.divIcon({
            className: "map-marker-icon",
            html: "",
            iconSize: PIN_ICON_SIZE,
            iconAnchor: PIN_ICON_ANCHOR
          });
      }
    }

    deferStoryMarkerElementSync(record, attemptsRemaining = 4) {
      globalScope.requestAnimationFrame(() => {
        this.syncStoryMarkerElements(record, attemptsRemaining);
      });
    }

    syncStoryMarkerElements(record, attemptsRemaining = 0) {
      if (!record) {
        return;
      }

      record.markerElement = record.marker.getElement() || null;

      if (record.markerElement) {
        record.markerElement.classList.add("story-marker-dot");
      }

      const tooltip = record.marker.getTooltip();
      record.tooltipElement = tooltip && typeof tooltip.getElement === "function"
        ? tooltip.getElement()
        : null;

      if (record.tooltipElement) {
        record.tooltipElement.classList.add("location-label--story");
      }

      this.applyStoryMarkerVisualState(record);

      if ((!record.markerElement || !record.tooltipElement) && attemptsRemaining > 0) {
        globalScope.setTimeout(() => {
          this.deferStoryMarkerElementSync(record, attemptsRemaining - 1);
        }, 80);
      }
    }

    deferAuxiliaryMarkerElementSync(record, attemptsRemaining = 4) {
      globalScope.requestAnimationFrame(() => {
        this.syncAuxiliaryMarkerElements(record, attemptsRemaining);
      });
    }

    syncAuxiliaryMarkerElements(record, attemptsRemaining = 0) {
      if (!record) {
        return;
      }

      record.markerElement = record.marker.getElement() || null;
      record.markerInnerElement = record.markerElement
        ? record.markerElement.querySelector(".map-marker")
        : null;

      if (record.markerInnerElement) {
        record.markerInnerElement.classList.add("map-marker--interactive");
      }

      const tooltip = record.marker.getTooltip();
      record.tooltipElement = tooltip && typeof tooltip.getElement === "function"
        ? tooltip.getElement()
        : null;

      if (record.tooltipElement) {
        record.tooltipElement.classList.add("location-label--auxiliary");
      }

      this.applyAuxiliaryMarkerVisualState(record);

      if ((!record.markerElement || !record.markerInnerElement) && attemptsRemaining > 0) {
        globalScope.setTimeout(() => {
          this.deferAuxiliaryMarkerElementSync(record, attemptsRemaining - 1);
        }, 80);
      }
    }

    getStoryEventBySlideIndex(slideIndex) {
      return Number.isInteger(slideIndex) ? this.storyEvents[slideIndex - 1] || null : null;
    }

    getPsychologyPhaseForSlide(slideIndex) {
      const storyEvent = this.getStoryEventBySlideIndex(slideIndex);
      return storyEvent && storyEvent.psychologyPhase
        ? storyEvent.psychologyPhase
        : "isolation";
    }

    getSlidePhase(slideIndex) {
      return this.getPsychologyPhaseForSlide(slideIndex);
    }

    getResolvedPsychologyPhase(record) {
      if (!record) {
        return "isolation";
      }

      if (
        Number.isInteger(this.activeStorySlideIndex)
        && record.location.slideIndices.includes(this.activeStorySlideIndex)
      ) {
        return this.getPsychologyPhaseForSlide(this.activeStorySlideIndex);
      }

      const visitedSlides = record.location.slideIndices
        .filter((slideNumber) => this.visitedStorySlides.has(slideNumber))
        .sort((firstSlide, secondSlide) => secondSlide - firstSlide);

      if (visitedSlides.length) {
        return this.getPsychologyPhaseForSlide(visitedSlides[0]);
      }

      if (record.location.psychologyPhase) {
        return record.location.psychologyPhase;
      }

      if (Array.isArray(record.location.psychologyPhases) && record.location.psychologyPhases.length) {
        return record.location.psychologyPhases[0];
      }

      return this.getPsychologyPhaseForSlide(record.location.slideIndices[0]);
    }

    getStoryMarkerStyle(record) {
      const phaseName = this.getResolvedPsychologyPhase(record);
      const phaseMeta = getPsychologyPhaseMeta(phaseName);
      const isActive = this.activeStorySlideIndex !== null
        && record.location.slideIndices.includes(this.activeStorySlideIndex);
      const isVisited = record.location.slideIndices.some((slideNumber) =>
        this.visitedStorySlides.has(slideNumber)
      );

      if (isActive) {
        return getStoryDotStyle(phaseName, "active");
      }

      if (record.isHovered) {
        return getStoryDotStyle(phaseName, "hover");
      }

      return getStoryDotStyle(phaseName, isVisited ? "visited" : "default");
    }

    applyStoryMarkerVisualState(record) {
      if (!record || !record.marker) {
        return;
      }

      const isActive = this.activeStorySlideIndex !== null
        && record.location.slideIndices.includes(this.activeStorySlideIndex);
      const isVisited = record.location.slideIndices.some((slideNumber) =>
        this.visitedStorySlides.has(slideNumber)
      );
      const phaseName = this.getResolvedPsychologyPhase(record);
      const style = this.getStoryMarkerStyle(record);
      record.currentPhase = phaseName;

      record.marker.setStyle(style);

      if (record.markerElement) {
        syncPhaseClassName(record.markerElement, phaseName);
        record.markerElement.classList.toggle("is-visited", isVisited);
        record.markerElement.classList.toggle("is-active", isActive);
        record.markerElement.classList.toggle("is-pulsing", record.isPulsing);
      }

      if (record.tooltipElement) {
        syncPhaseClassName(record.tooltipElement, phaseName);
        record.tooltipElement.classList.toggle("location-label--visited", isVisited);
        record.tooltipElement.classList.toggle("location-label--active", isActive);
        record.tooltipElement.classList.toggle("location-label--hovered", Boolean(record.isHovered));
      }
    }

    applyStoryMarkerStateToAll() {
      this.storyMarkerRecords.forEach((record) => {
        this.applyStoryMarkerVisualState(record);
      });
    }

    applyAuxiliaryMarkerVisualState(record) {
      if (!record || !record.marker) {
        return;
      }

      const isActive = this.activeAuxiliaryMarkerKey === record.selectionKey;

      if (record.markerInnerElement) {
        record.markerInnerElement.classList.toggle("is-hovered", record.isHovered);
        record.markerInnerElement.classList.toggle("is-selected", isActive);
      }

      if (record.markerElement) {
        record.markerElement.classList.toggle("map-marker-icon--selected", isActive);
      }

      if (record.tooltipElement) {
        record.tooltipElement.classList.toggle("location-label--active", isActive);
      }

      if (typeof record.marker.setZIndexOffset === "function") {
        record.marker.setZIndexOffset(isActive ? 1200 : 0);
      }
    }

    applyAuxiliaryMarkerStateToAll() {
      this.auxiliaryMarkerRecords.forEach((record) => {
        this.applyAuxiliaryMarkerVisualState(record);
      });
    }

    triggerStoryMarkerPulse(record) {
      if (!record) {
        return;
      }

      if (record.pulseTimerId) {
        globalScope.clearTimeout(record.pulseTimerId);
      }

      record.isPulsing = false;
      this.applyStoryMarkerVisualState(record);

      globalScope.requestAnimationFrame(() => {
        record.isPulsing = true;
        this.applyStoryMarkerVisualState(record);

        record.pulseTimerId = globalScope.setTimeout(() => {
          record.isPulsing = false;
          record.pulseTimerId = null;
          this.applyStoryMarkerVisualState(record);
        }, STORY_MARKER_PULSE_MS);
      });
    }

    markSlideVisited(slideIndex) {
      if (!Number.isInteger(slideIndex)) {
        return;
      }

      this.visitedStorySlides.add(slideIndex);
      const record = this.storyMarkerBySlideIndex.get(slideIndex);

      if (record) {
        this.applyStoryMarkerVisualState(record);
      }
    }

    // The mysterious little traveler stands beside the dot of the reader's
    // current point in the story (slide numbers are 1-based).
    placeTraveler(slideNumber, { walk = true } = {}) {
      if (!this.map || !globalScope.MysteriousFigure) {
        return;
      }

      const record = this.storyMarkerBySlideIndex.get(slideNumber);

      if (!record) {
        return;
      }

      const latLng = toLatLng(record.location);
      this.updateTimeOfDay(slideNumber);

      if (!this.travelerMarker) {
        this.travelerMarker = globalScope.L.marker(latLng, {
          icon: globalScope.L.divIcon({
            className: "map-traveler",
            html: globalScope.MysteriousFigure.createFigureSvg({
              className: "mystery-figure--map",
              label: "You are here"
            }),
            iconSize: TRAVELER_ICON_SIZE,
            iconAnchor: TRAVELER_ICON_ANCHOR
          }),
          interactive: false,
          keyboard: false,
          pane: this.ensureTravelerPane()
        }).addTo(this.map);
        this.travelerSlideNumber = slideNumber;
        return;
      }

      if (this.travelerSlideNumber === slideNumber) {
        return;
      }

      const element = this.travelerMarker.getElement();

      if (walk && element) {
        element.classList.add("is-walking");
        globalScope.clearTimeout(this.travelerWalkTimer);
        this.travelerWalkTimer = globalScope.setTimeout(() => {
          element.classList.remove("is-walking");
        }, 1300);
      }

      this.travelerMarker.setLatLng(latLng);
      this.travelerSlideNumber = slideNumber;
    }

    setActiveStoryMarker(slideIndex, { pulse = true } = {}) {
      const previousRecord = this.storyMarkerBySlideIndex.get(this.activeStorySlideIndex);
      const nextRecord = this.storyMarkerBySlideIndex.get(slideIndex);

      if (Number.isInteger(slideIndex)) {
        this.placeTraveler(slideIndex);
      }

      this.clearAuxiliaryMarkerSelection();
      this.activeStorySlideIndex = Number.isInteger(slideIndex) ? slideIndex : null;

      if (previousRecord && previousRecord !== nextRecord) {
        this.applyStoryMarkerVisualState(previousRecord);
      }

      if (nextRecord) {
        this.applyStoryMarkerVisualState(nextRecord);

        if (pulse) {
          this.triggerStoryMarkerPulse(nextRecord);
        }
      }
    }

    clearActiveStoryMarker() {
      const record = this.storyMarkerBySlideIndex.get(this.activeStorySlideIndex);
      this.activeStorySlideIndex = null;

      if (record) {
        this.applyStoryMarkerVisualState(record);
      }
    }

    setActiveAuxiliaryMarker(location) {
      const selectionKey = `${location.markerType || "aux"}::${location.label}::${location.lat}::${location.lng}`;
      const previousRecord = this.auxiliaryMarkerByKey.get(this.activeAuxiliaryMarkerKey);
      const nextRecord = this.auxiliaryMarkerByKey.get(selectionKey);

      if (this.activeStorySlideIndex !== null) {
        this.clearActiveStoryMarker();
      }

      this.activeAuxiliaryMarkerKey = nextRecord ? selectionKey : null;

      if (previousRecord && previousRecord !== nextRecord) {
        this.applyAuxiliaryMarkerVisualState(previousRecord);
      }

      if (nextRecord) {
        this.applyAuxiliaryMarkerVisualState(nextRecord);
      }
    }

    clearAuxiliaryMarkerSelection() {
      const record = this.auxiliaryMarkerByKey.get(this.activeAuxiliaryMarkerKey);
      this.activeAuxiliaryMarkerKey = null;

      if (record) {
        this.applyAuxiliaryMarkerVisualState(record);
      }
    }

    clearActiveAuxiliaryMarker() {
      this.clearAuxiliaryMarkerSelection();
    }

    resetVisitedStoryMarkers() {
      this.visitedStorySlides.clear();
      this.applyStoryMarkerStateToAll();
      this.clearPsychologicalPath();
    }

    /* Psychological path through the city */
    renderPsychologicalPath() {
      if (!ENABLE_PSYCHOLOGICAL_PATH || !this.map || !this.storyEvents.length) {
        return;
      }

      if (this.storyPathSegments.length) {
        return;
      }

      const segments = [];

      for (let index = 0; index < this.storyEvents.length - 1; index += 1) {
        const startEvent = this.storyEvents[index];
        const endEvent = this.storyEvents[index + 1];
        const phaseName = endEvent.psychologyPhase || startEvent.psychologyPhase || "isolation";
        const line = globalScope.L.polyline(
          [toLatLng(startEvent), toLatLng(endEvent)],
          getPsychologyPhaseMeta(phaseName).path.future
        ).addTo(this.map);

        segments.push({
          line,
          phaseName,
          targetSlideIndex: index + 2
        });
      }

      this.storyPathSegments = segments;

      if (!this.storyPathSegments.length) {
        return;
      }

      this.clearPsychologicalPath();
    }

    hideStoryPathLayers() {
      this.storyPathSegments.forEach((segmentRecord) => {
        segmentRecord.line.setStyle({ opacity: 0 });
      });
    }

    showStoryPath() {
      this.storyPathVisible = true;
      this.updatePsychologicalPathProgress(this.activeStorySlideIndex);
    }

    applyPsychologicalPathState(segmentRecord, stateName) {
      if (!segmentRecord || !segmentRecord.line) {
        return;
      }

      const phaseMeta = getPsychologyPhaseMeta(segmentRecord.phaseName);
      const pathStyle = phaseMeta.path[stateName] || phaseMeta.path.future;

      segmentRecord.line.setStyle(pathStyle);
    }

    updatePsychologicalPathProgress(currentSlideIndex) {
      if (!ENABLE_PSYCHOLOGICAL_PATH || !this.storyPathSegments.length) {
        return;
      }

      if (!Number.isInteger(currentSlideIndex) || currentSlideIndex < 1) {
        this.clearPsychologicalPath();
        return;
      }

      this.storyPathVisible = true;

      this.storyPathSegments.forEach((segmentRecord) => {
        let stateName = "future";

        if (segmentRecord.targetSlideIndex === currentSlideIndex) {
          stateName = "current";
        } else if (segmentRecord.targetSlideIndex < currentSlideIndex) {
          stateName = "completed";
        }

        this.applyPsychologicalPathState(segmentRecord, stateName);
      });
    }

    clearPsychologicalPath() {
      this.storyPathVisible = KEEP_BASE_PATH_VISIBLE;

      this.storyPathSegments.forEach((segmentRecord) => {
        if (!KEEP_BASE_PATH_VISIBLE) {
          segmentRecord.line.setStyle({ opacity: 0 });
          return;
        }

        this.applyPsychologicalPathState(segmentRecord, "future");
      });
    }

    initPsychMapLegend() {
      if (!ENABLE_PSYCHOLOGICAL_LEGEND || !this.map || this.psychLegendControl) {
        return;
      }

      const legendControl = globalScope.L.control({ position: "bottomleft" });

      legendControl.onAdd = () => {
        const container = globalScope.document.createElement("section");
        const isMobile = globalScope.matchMedia && globalScope.matchMedia("(max-width: 820px)").matches;

        container.className = "psych-map-legend";
        container.classList.toggle("is-collapsed", Boolean(isMobile));
        container.innerHTML = `
          <button class="psych-map-legend__toggle" type="button" aria-expanded="${isMobile ? "false" : "true"}">
            <span>Psychological Map Key</span>
            <span class="psych-map-legend__toggle-symbol" aria-hidden="true">${isMobile ? "+" : "−"}</span>
          </button>
          <div class="psych-map-legend__body">
            <p class="psych-map-legend__summary">${PSYCH_LEGEND_DESCRIPTION}</p>
            <ul class="psych-map-legend__items">
              ${PSYCHOLOGICAL_LEGEND_ITEMS.map((item) => `
                <li class="psych-map-legend__item">
                  <span class="psych-map-legend__swatch phase-${item.phase}"></span>
                  <span class="psych-map-legend__copy"><strong>${item.label}:</strong> ${item.description}</span>
                </li>
              `).join("")}
            </ul>
            <div class="psych-map-legend__symbols">
              <p><span class="psych-map-legend__marker psych-map-legend__marker--solid"></span> Solid marker = unvisited location</p>
              <p><span class="psych-map-legend__marker psych-map-legend__marker--faded"></span> Faded marker = already visited</p>
              <p><span class="psych-map-legend__marker psych-map-legend__marker--pulse"></span> Pulsing marker = current location</p>
              <p><span class="psych-map-legend__path"></span> Dirt road = Raskolnikov’s path through the city, point by point</p>
              <p><span class="psych-map-legend__house" aria-hidden="true">&#8962;</span> Each building is drawn from the novel’s description of the place</p>
            </div>
          </div>
        `;

        const toggle = container.querySelector(".psych-map-legend__toggle");

        if (toggle) {
          toggle.addEventListener("click", () => {
            const willCollapse = !container.classList.contains("is-collapsed");
            container.classList.toggle("is-collapsed", willCollapse);
            toggle.setAttribute("aria-expanded", willCollapse ? "false" : "true");
            const toggleSymbol = container.querySelector(".psych-map-legend__toggle-symbol");

            if (toggleSymbol) {
              toggleSymbol.textContent = willCollapse ? "+" : "−";
            }
          });
        }

        globalScope.L.DomEvent.disableClickPropagation(container);
        globalScope.L.DomEvent.disableScrollPropagation(container);

        this.psychLegendElement = container;
        this.psychLegendToggleElement = toggle;

        return container;
      };

      legendControl.addTo(this.map);
      this.psychLegendControl = legendControl;
    }

    initPsychPhaseLabels() {
      if (!ENABLE_PSYCHOLOGICAL_PHASE_LABELS || !this.map || this.psychPhaseLabelMarkers.length) {
        return;
      }

      this.psychPhaseLabelMarkers = PHASE_LABEL_DEFINITIONS
        .map((definition) => {
          const storyEvent = this.storyEvents.find((event) => event.locationName === definition.title);

          if (!storyEvent) {
            return null;
          }

          return globalScope.L.marker([storyEvent.lat, storyEvent.lng], {
            interactive: false,
            keyboard: false,
            zIndexOffset: -150,
            icon: globalScope.L.divIcon({
              className: `psych-phase-label psych-phase-label--${definition.phase}`,
              html: `<span>${definition.label}</span>`,
              iconSize: [94, 28],
              iconAnchor: [16, 26]
            })
          }).addTo(this.map);
        })
        .filter(Boolean);

      this.updatePsychPhaseLabelVisibility();
    }

    updatePsychPhaseLabelVisibility() {
      if (!ENABLE_PSYCHOLOGICAL_PHASE_LABELS || !this.map || !this.psychPhaseLabelMarkers.length) {
        return;
      }

      const shouldShowLabels = this.map.getZoom() <= PSYCH_PHASE_LABEL_MAX_ZOOM;

      this.psychPhaseLabelMarkers.forEach((marker) => {
        const element = marker.getElement();

        if (element) {
          element.classList.toggle("is-hidden", !shouldShowLabels);
        }
      });
    }

    markPsychMarkerVisited(slideIndex) {
      this.markSlideVisited(slideIndex);
    }

    markPhaseMarkerVisited(slideIndex) {
      this.markSlideVisited(slideIndex);
    }

    setActivePsychMarker(slideIndex, options) {
      this.setActiveStoryMarker(slideIndex, options);
    }

    setActivePhaseMarker(slideIndex, options) {
      this.setActiveStoryMarker(slideIndex, options);
    }

    clearPsychActiveMarker() {
      this.clearActiveStoryMarker();
    }

    clearActivePhaseMarker() {
      this.clearActiveStoryMarker();
    }

    renderPhasePath() {
      this.renderPsychologicalPath();
    }

    renderStoryPath() {
      this.renderPsychologicalPath();
    }

    updatePhasePathProgress(currentSlideIndex) {
      this.updatePsychologicalPathProgress(currentSlideIndex);
    }

    updateStoryPathProgress(currentSlideIndex) {
      this.updatePsychologicalPathProgress(currentSlideIndex);
    }

    clearStoryPath() {
      this.clearPsychologicalPath();
    }

    stopMapMotion() {
      if (!this.map || typeof this.map.stop !== "function") {
        return;
      }

      this.map.stop();
    }

    focusStorySlide(slideIndex, options = {}) {
      if (!this.map || !Number.isInteger(slideIndex)) {
        return;
      }

      const storyEvent = this.storyEvents[slideIndex - 1];

      if (!storyEvent) {
        return;
      }

      const animate = options.animate !== false;
      this.stopMapMotion();

      if (!animate) {
        this.map.setView([storyEvent.lat, storyEvent.lng], STORY_MARKER_FOCUS_ZOOM, {
          animate: false
        });
        return;
      }

      this.map.flyTo([storyEvent.lat, storyEvent.lng], STORY_MARKER_FOCUS_ZOOM, {
        animate: true,
        duration: 0.9,
        easeLinearity: 0.25
      });
    }

    // Fit the map to every location so the user can quickly reveal the global
    // markers that sit outside the default St. Petersburg story bounds.
    zoomOutToAllLocations() {
      if (!this.map || !this.locations.length) {
        return;
      }

      this.stopMapMotion();
      const allBounds = this.locations.map(toLatLng);
      this.clearAuxiliaryMarkerSelection();

      if (allBounds.length === 1) {
        this.map.flyTo(allBounds[0], GLOBAL_MAP_MAX_ZOOM, {
          animate: true,
          duration: 0.95,
          easeLinearity: 0.22
        });
        return;
      }

      this.map.flyToBounds(allBounds, {
        animate: true,
        duration: 1.05,
        easeLinearity: 0.2,
        padding: [72, 72],
        maxZoom: GLOBAL_MAP_MAX_ZOOM
      });
    }

    setInteractivity(isEnabled) {
      this.interactionEnabled = Boolean(isEnabled);

      if (!this.map) {
        return;
      }

      const method = this.interactionEnabled ? "enable" : "disable";

      [
        this.map.dragging,
        this.map.touchZoom,
        this.map.doubleClickZoom,
        this.map.scrollWheelZoom,
        this.map.boxZoom,
        this.map.keyboard,
        this.map.tap
      ].forEach((handler) => {
        if (handler && typeof handler[method] === "function") {
          handler[method]();
        }
      });

      this.mapElement.classList.toggle("map-canvas--locked", !this.interactionEnabled);
    }

    setLocationSelectHandler(handler) {
      this.locationSelectHandler = typeof handler === "function" ? handler : null;
    }

    handleLocationSelection(location) {
      if (!this.interactionEnabled || typeof this.locationSelectHandler !== "function") {
        return;
      }

      this.focusLocation(location);

      if (Number.isInteger(location.slideIndex)) {
        this.setActiveStoryMarker(location.slideIndex, { pulse: true });
      }

      if (this.locationSelectTimer) {
        globalScope.clearTimeout(this.locationSelectTimer);
      }

      this.locationSelectTimer = globalScope.setTimeout(() => {
        this.locationSelectTimer = null;
        this.locationSelectHandler(location);
      }, STORY_MARKER_OPEN_DELAY_MS);
    }

    handleAuxiliaryLocationSelection(location) {
      if (!this.interactionEnabled) {
        return;
      }

      this.focusLocation(location);
      this.setActiveAuxiliaryMarker(location);
    }

    focusLocation(location) {
      if (!this.map) {
        return;
      }

      this.map.flyTo(toLatLng(location), STORY_MARKER_FOCUS_ZOOM, {
        animate: true,
        duration: 0.9,
        easeLinearity: 0.25
      });
    }

    getTooltipDirection(location, index) {
      return location.tooltipDirection || TOOLTIP_DIRECTIONS[index % TOOLTIP_DIRECTIONS.length];
    }

    getTooltipOffset(location, index) {
      const isAuxiliaryMarker = location.markerType && location.markerType !== "story";

      switch (this.getTooltipDirection(location, index)) {
        case "right":
          return isAuxiliaryMarker ? [24, -12] : [26, -10];
        case "left":
          return isAuxiliaryMarker ? [-24, -12] : [-26, -10];
        case "bottom":
          return isAuxiliaryMarker ? [0, 18] : [0, 12];
        case "top":
        default:
          return isAuxiliaryMarker ? [0, -20] : [0, -54];
      }
    }

    showPlaceholder(title, copy) {
      this.placeholderElement.hidden = false;
      this.placeholderTitleElement.textContent = title;
      this.placeholderCopyElement.textContent = copy;
    }

    hidePlaceholder() {
      this.placeholderElement.hidden = true;
    }
  }

  globalScope.GeographyOfGuiltMap = Object.freeze({
    SceneMapController
  });
})(window);
