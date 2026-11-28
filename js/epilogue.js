(function attachEpilogueScene(globalScope) {
  // The epilogue painting: Sonya and Raskolnikov seen from behind, sitting in
  // the long grass on a hilltop above the river at sunset. She rests her head
  // on his shoulder and his arm is around her waist; the low sun behind them
  // rim-lights them in gold, rays fan out toward the viewer, and the wind
  // lifts Sonya's blonde hair. Drawn on a 900 x 560 grid in the site's
  // inked storybook style. Motion lives in css/styles.css (.epilogue-...).
  const INK = "#3a2618";
  const SUN = { x: 468, y: 300 };
  const CREST_Y = 418;

  function createRandom(seed) {
    let value = seed;
    return () => {
      value = (value * 16807) % 2147483647;
      return (value - 1) / 2147483646;
    };
  }

  // Top edge of the hill (matches the hill path).
  function hillY(x) {
    const t = (x - 450) / 450;
    return CREST_Y + t * t * 46 + (x > 450 ? t * 6 : 0);
  }

  function buildRays() {
    const rays = [];
    const count = 16;

    for (let index = 0; index < count; index += 1) {
      const angle = -Math.PI + (index + 0.5) * (Math.PI / count) + (index % 2 ? 0.03 : -0.02);
      const spread = 0.045 + (index % 3) * 0.018;
      const reach = 760;
      const x1 = SUN.x + Math.cos(angle - spread) * reach;
      const y1 = SUN.y + Math.sin(angle - spread) * reach;
      const x2 = SUN.x + Math.cos(angle + spread) * reach;
      const y2 = SUN.y + Math.sin(angle + spread) * reach;
      rays.push(`<polygon points="${SUN.x},${SUN.y} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" opacity="${(0.35 + (index % 3) * 0.2).toFixed(2)}"/>`);
    }

    return rays.join("");
  }

  // Tapered, filled grass blades (look far softer than plain strokes).
  function blade(x, baseY, height, lean, width, fill) {
    const tipX = x + lean;
    const tipY = baseY - height;
    return `<path d="M${(x - width).toFixed(1)} ${baseY.toFixed(1)} Q${(x + lean * 0.35 - width * 0.2).toFixed(1)} ${(baseY - height * 0.55).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q${(x + lean * 0.35 + width * 0.6).toFixed(1)} ${(baseY - height * 0.5).toFixed(1)} ${(x + width).toFixed(1)} ${baseY.toFixed(1)} Z" fill="${fill}"/>`;
  }

  function buildGrass(random, { count, minHeight, maxHeight, yJitter, yOffset, width, fills, xMin = 0, xMax = 900 }) {
    const groups = [[], [], []];

    for (let index = 0; index < count; index += 1) {
      const x = xMin + random() * (xMax - xMin);
      const baseY = hillY(x) + yOffset + random() * yJitter;
      const height = minHeight + random() * (maxHeight - minHeight);
      const lean = (random() - 0.3) * height * 0.45;
      groups[index % 3].push(blade(x, baseY, height, lean, width * (0.7 + random() * 0.6), fills[Math.floor(random() * fills.length)]));
    }

    return groups.map((blades, index) => `<g class="epilogue-grass epilogue-grass--${index}">${blades.join("")}</g>`).join("");
  }

  function daisy(x, y, scale) {
    const petals = [];
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      petals.push(`<ellipse cx="${(x + Math.cos(angle) * 4.2 * scale).toFixed(1)}" cy="${(y + Math.sin(angle) * 4.2 * scale).toFixed(1)}" rx="${(2.6 * scale).toFixed(1)}" ry="${(1.5 * scale).toFixed(1)}" transform="rotate(${(angle * 180 / Math.PI).toFixed(0)} ${(x + Math.cos(angle) * 4.2 * scale).toFixed(1)} ${(y + Math.sin(angle) * 4.2 * scale).toFixed(1)})" fill="#fffdf4"/>`);
    }
    return `<g>${petals.join("")}<circle cx="${x}" cy="${y}" r="${(2.4 * scale).toFixed(1)}" fill="#f2b632"/></g>`;
  }

  function cornflower(x, y, scale) {
    return `<g fill="#5b7fd6"><circle cx="${x}" cy="${y}" r="${(3.6 * scale).toFixed(1)}"/><circle cx="${(x - 3 * scale).toFixed(1)}" cy="${(y - 2 * scale).toFixed(1)}" r="${(2.2 * scale).toFixed(1)}"/><circle cx="${(x + 3 * scale).toFixed(1)}" cy="${(y - 2 * scale).toFixed(1)}" r="${(2.2 * scale).toFixed(1)}"/><circle cx="${x}" cy="${y}" r="${(1.3 * scale).toFixed(1)}" fill="#2f3f8a"/></g>`;
  }

  function buildFlowers(random) {
    const flowers = [];
    for (let index = 0; index < 26; index += 1) {
      const x = 20 + random() * 860;
      if (x > 330 && x < 600 && random() < 0.7) {
        continue;
      }
      const y = hillY(x) + 40 + random() * 90;
      const scale = 0.8 + random() * 0.7;
      flowers.push(`<path d="M${x.toFixed(1)} ${(y + 12).toFixed(1)} Q${(x + 2).toFixed(1)} ${(y + 6).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#4f8a3c" stroke-width="1.4" fill="none"/>`);
      flowers.push(random() < 0.65 ? daisy(x, y, scale) : cornflower(x, y, scale));
    }
    return flowers.join("");
  }

  function buildMotes(random) {
    const motes = [];
    for (let index = 0; index < 18; index += 1) {
      const x = 250 + random() * 440;
      const y = 200 + random() * 200;
      motes.push(`<circle class="epilogue-mote" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + random() * 1.8).toFixed(1)}" style="animation-delay:${(-random() * 6).toFixed(2)}s"/>`);
    }
    return motes.join("");
  }

  function crossStitchRow(x1, x2, y, color) {
    const marks = [];
    for (let x = x1; x <= x2; x += 7) {
      marks.push(`<path d="M${x - 2} ${y - 2} l4 4 M${x + 2} ${y - 2} l-4 4" />`);
    }
    return `<g stroke="${color}" stroke-width="1.3" fill="none" stroke-linecap="round">${marks.join("")}</g>`;
  }

  // Russian folk embroidery: a band of small diamonds with dots between, and
  // optional zigzag borders, instead of plain crosses.
  function folkBand(x1, x2, y, { diamond = "#b3302a", dot = "#2a1c12", border = "#b3302a", size = 3, zigzag = true } = {}) {
    const parts = [];
    for (let x = x1 + size; x <= x2 - size; x += size * 3) {
      parts.push(`<path d="M${x} ${y - size} L${x + size} ${y} L${x} ${y + size} L${x - size} ${y} Z" fill="${diamond}"/>`);
      parts.push(`<circle cx="${x + size * 1.5}" cy="${y}" r="${(size * 0.32).toFixed(2)}" fill="${dot}"/>`);
    }
    if (zigzag) {
      let top = `M${x1} ${y - size * 1.9}`;
      let bottom = `M${x1} ${y + size * 1.9}`;
      for (let x = x1; x < x2; x += size * 1.5) {
        const up = ((x - x1) / (size * 1.5)) % 2 === 0;
        top += ` L${(x + size * 1.5).toFixed(1)} ${(y - size * (up ? 1.4 : 1.9)).toFixed(1)}`;
        bottom += ` L${(x + size * 1.5).toFixed(1)} ${(y + size * (up ? 1.4 : 1.9)).toFixed(1)}`;
      }
      parts.push(`<path d="${top} ${bottom}" fill="none" stroke="${border}" stroke-width="0.8"/>`);
    }
    return `<g stroke="none">${parts.join("")}</g>`;
  }

  // ---------- Landscape details ----------
  function orthodoxCross(x, topY, size, color = "#d9a63a") {
    const h = size;
    return `<g stroke="${color}" stroke-width="${(size / 8).toFixed(1)}" stroke-linecap="round">
      <path d="M${x} ${topY} V${topY + h}"/>
      <path d="M${x - h * 0.18} ${topY + h * 0.16} H${x + h * 0.18}"/>
      <path d="M${x - h * 0.3} ${topY + h * 0.38} H${x + h * 0.3}"/>
      <path d="M${x - h * 0.2} ${topY + h * 0.72} L${x + h * 0.2} ${topY + h * 0.6}"/>
    </g>`;
  }

  function onionDome(cx, baseY, width, height, fill, highlight, stars = false) {
    const w = width / 2;
    const tipY = baseY - height;
    let starMarks = "";
    if (stars) {
      starMarks = [[-0.35, 0.45], [0.25, 0.35], [-0.05, 0.62], [0.4, 0.68], [-0.45, 0.75]]
        .map(([dx, dy]) => `<circle cx="${(cx + dx * w).toFixed(1)}" cy="${(tipY + dy * height).toFixed(1)}" r="${(width / 22).toFixed(1)}" fill="#f2cf5a" stroke="none"/>`).join("");
    }
    return `<g>
      <path d="M${cx - w * 0.82} ${baseY} C${cx - w * 1.15} ${baseY - height * 0.45} ${cx - w * 0.55} ${baseY - height * 0.62} ${cx} ${tipY}
               C${cx + w * 0.55} ${baseY - height * 0.62} ${cx + w * 1.15} ${baseY - height * 0.45} ${cx + w * 0.82} ${baseY} Z" fill="${fill}"/>
      <path d="M${cx - w * 0.5} ${baseY - height * 0.3} C${cx - w * 0.55} ${baseY - height * 0.5} ${cx - w * 0.25} ${baseY - height * 0.66} ${cx - w * 0.05} ${tipY + height * 0.12}" fill="none" stroke="${highlight}" stroke-width="${(width / 9).toFixed(1)}" stroke-linecap="round"/>
      ${starMarks}
    </g>`;
  }

  // A whitewashed Russian Orthodox church: tented bell tower, a main block
  // with kokoshnik gables and arched windows, a large gold central onion dome
  // and four smaller blue star-spangled domes, all with Orthodox crosses.
  function russianChurch(x, groundY) {
    const wall = "#f3ead8";
    const shade = "#d8ccb4";
    return `<g class="epilogue-church" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round">
      <!-- bell tower with tented (shatyor) roof -->
      <rect x="${x}" y="${groundY - 50}" width="14" height="50" fill="${wall}"/>
      <rect x="${x + 2}" y="${groundY - 62}" width="10" height="12" fill="${wall}"/>
      <path d="M${x + 4} ${groundY - 59} v6 M${x + 10} ${groundY - 59} v6" stroke-width="1"/>
      <path d="M${x - 1} ${groundY - 62} L${x + 7} ${groundY - 86} L${x + 15} ${groundY - 62} Z" fill="#4f7d5c"/>
      <path d="M${x + 3} ${groundY - 66} L${x + 7} ${groundY - 80} M${x + 11} ${groundY - 66} L${x + 8} ${groundY - 78}" stroke="#7aa684" stroke-width="1"/>
      ${onionDome(x + 7, groundY - 85, 7, 9, "#d9a63a", "#ffe9a0")}
      ${orthodoxCross(x + 7, groundY - 104, 10)}
      <path d="M${x + 4} ${groundY - 40} q3 -5 6 0 v8 h-6 Z M${x + 4} ${groundY - 22} q3 -5 6 0 v8 h-6 Z" fill="#5a4a5a" stroke-width="0.9"/>
      <!-- refectory joining tower and church -->
      <rect x="${x + 14}" y="${groundY - 26}" width="16" height="26" fill="${shade}"/>
      <path d="M${x + 13} ${groundY - 26} L${x + 22} ${groundY - 33} L${x + 31} ${groundY - 26} Z" fill="#4f7d5c"/>
      <!-- main church block -->
      <rect x="${x + 30}" y="${groundY - 44}" width="42" height="44" fill="${wall}"/>
      <path d="M${x + 30} ${groundY - 44} q5.25 -9 10.5 0 q5.25 -9 10.5 0 q5.25 -9 10.5 0 q5.25 -9 10.5 0" fill="${wall}"/>
      <path d="M${x + 33} ${groundY - 44} q2.25 -4 4.5 0 M${x + 43.5} ${groundY - 44} q2.25 -4 4.5 0 M${x + 54} ${groundY - 44} q2.25 -4 4.5 0 M${x + 64.5} ${groundY - 44} q2.25 -4 4.5 0" fill="none" stroke-width="0.9"/>
      <g fill="#5a4a5a" stroke-width="0.9">
        <path d="M${x + 36} ${groundY - 26} q3 -6 6 0 v10 h-6 Z"/>
        <path d="M${x + 48} ${groundY - 28} q3 -6 6 0 v12 h-6 Z"/>
        <path d="M${x + 60} ${groundY - 26} q3 -6 6 0 v10 h-6 Z"/>
      </g>
      <path d="M${x + 47} ${groundY} v-9 q4 -6 8 0 v9 Z" fill="#6b4a32" stroke-width="1"/>
      <!-- drums and domes -->
      <rect x="${x + 33}" y="${groundY - 60}" width="8" height="10" fill="${wall}"/>
      <rect x="${x + 61}" y="${groundY - 60}" width="8" height="10" fill="${wall}"/>
      ${onionDome(x + 37, groundY - 60, 11, 13, "#3d64a8", "#8fb0e6", true)}
      ${onionDome(x + 65, groundY - 60, 11, 13, "#3d64a8", "#8fb0e6", true)}
      ${orthodoxCross(x + 37, groundY - 82, 9)}
      ${orthodoxCross(x + 65, groundY - 82, 9)}
      <rect x="${x + 44}" y="${groundY - 70}" width="14" height="18" fill="${wall}"/>
      <path d="M${x + 47} ${groundY - 66} v8 M${x + 51} ${groundY - 66} v8 M${x + 55} ${groundY - 66} v8" stroke-width="0.9"/>
      ${onionDome(x + 51, groundY - 70, 20, 22, "#d9a63a", "#fff0b0")}
      ${orthodoxCross(x + 51, groundY - 106, 15)}
      <!-- fence -->
      <path d="M${x - 14} ${groundY + 2} H${x + 90}" stroke-width="1"/>
      <path d="M${x - 12} ${groundY + 2} v-6 M${x - 4} ${groundY + 2} v-6 M${x + 80} ${groundY + 2} v-6 M${x + 88} ${groundY + 2} v-6" stroke-width="1"/>
    </g>`;
  }

  // A log izba with gabled roof, carved white window frames and chimney smoke.
  function izba(x, groundY, scale = 1, smokeDelay = 0) {
    const w = 26 * scale;
    const h = 15 * scale;
    const logs = [];
    for (let i = 1; i < 4; i += 1) {
      logs.push(`M${x} ${(groundY - (h * i) / 4).toFixed(1)} H${(x + w).toFixed(1)}`);
    }
    return `<g stroke="${INK}" stroke-width="1.1" stroke-linejoin="round">
      <rect x="${x}" y="${groundY - h}" width="${w}" height="${h}" fill="#8a5a36"/>
      <path d="${logs.join(" ")}" stroke="#5e3b22" stroke-width="0.8"/>
      <path d="M${x - 3 * scale} ${groundY - h} L${x + w / 2} ${groundY - h - 12 * scale} L${x + w + 3 * scale} ${groundY - h} Z" fill="#6d4a32"/>
      <path d="M${x + w / 2} ${groundY - h - 12 * scale} v-3" stroke-width="1"/>
      <rect x="${x + w * 0.2}" y="${groundY - h * 0.75}" width="${6 * scale}" height="${6 * scale}" fill="#ffd77a" stroke="#f7f1e2" stroke-width="${1.6 * scale}"/>
      <rect x="${x + w * 0.62}" y="${groundY - h * 0.75}" width="${6 * scale}" height="${6 * scale}" fill="#ffd77a" stroke="#f7f1e2" stroke-width="${1.6 * scale}"/>
      <path d="M${x + w * 0.16} ${groundY - h * 0.8} l${4 * scale} ${-3 * scale} l${4 * scale} ${3 * scale}" fill="none" stroke="#f7f1e2" stroke-width="1"/>
      <rect x="${x + w * 0.74}" y="${groundY - h - 10 * scale}" width="${3.4 * scale}" height="${6 * scale}" fill="#7a5a44"/>
      <g class="epilogue-smoke" style="animation-delay:${smokeDelay}s" fill="#e9e1ec" stroke="none" opacity="0.8">
        <circle cx="${x + w * 0.78}" cy="${groundY - h - 14 * scale}" r="${2.2 * scale}"/>
        <circle cx="${x + w * 0.82}" cy="${groundY - h - 19 * scale}" r="${2.8 * scale}"/>
        <circle cx="${x + w * 0.9}" cy="${groundY - h - 25 * scale}" r="${3.2 * scale}"/>
      </g>
    </g>`;
  }

  function spruce(x, groundY, height) {
    const w = height * 0.42;
    return `<path d="M${x} ${groundY - height}
      L${x + w * 0.35} ${groundY - height * 0.62} L${x + w * 0.18} ${groundY - height * 0.62}
      L${x + w * 0.5} ${groundY - height * 0.3} L${x + w * 0.25} ${groundY - height * 0.3}
      L${x + w * 0.6} ${groundY} L${x - w * 0.6} ${groundY}
      L${x - w * 0.25} ${groundY - height * 0.3} L${x - w * 0.5} ${groundY - height * 0.3}
      L${x - w * 0.18} ${groundY - height * 0.62} L${x - w * 0.35} ${groundY - height * 0.62} Z"/>`;
  }

  function spruceForest(random, x1, x2, groundY, minH, maxH, fill) {
    const trees = [];
    for (let x = x1; x < x2; x += 7 + random() * 6) {
      trees.push(spruce(x, groundY + random() * 4, minH + random() * (maxH - minH)));
    }
    return `<g fill="${fill}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round">${trees.join("")}</g>`;
  }

  // A birch: white trunk with black markings, drooping branches and layered
  // leaf clusters with highlights.
  function birch(x, groundY, height, lean, random) {
    const topX = x + lean;
    const topY = groundY - height;
    const marks = [];
    for (let i = 0; i < 6; i += 1) {
      const t = 0.15 + random() * 0.75;
      const mx = x + lean * t;
      const my = groundY - height * t;
      marks.push(`<path d="M${(mx - 2).toFixed(1)} ${my.toFixed(1)} h${(2 + random() * 2.5).toFixed(1)}" stroke="#2a2420" stroke-width="1.4"/>`);
    }
    const clusters = [];
    const leafColors = ["#5f9f45", "#78b456", "#8fc464", "#a9d27a"];
    for (let i = 0; i < 9; i += 1) {
      const cx = topX + (random() - 0.5) * height * 0.55;
      const cy = topY + 8 + random() * height * 0.42;
      clusters.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(7 + random() * 9).toFixed(1)}" ry="${(9 + random() * 12).toFixed(1)}" fill="${leafColors[i % leafColors.length]}"/>`);
    }
    const droops = [];
    for (let i = 0; i < 6; i += 1) {
      const sx = topX + (random() - 0.5) * height * 0.4;
      const sy = topY + 10 + random() * height * 0.3;
      droops.push(`<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} q${((random() - 0.5) * 8).toFixed(1)} 10 ${((random() - 0.5) * 6).toFixed(1)} ${(16 + random() * 12).toFixed(1)}" stroke="#4f8a3c" stroke-width="1.2" fill="none"/>`);
    }
    return `<g class="epilogue-tree" stroke="${INK}" stroke-width="1.1">
      <path d="M${x - 2.5} ${groundY} Q${x + lean * 0.5 - 1.5} ${groundY - height * 0.5} ${topX - 1} ${topY + 12} L${topX + 1} ${topY + 12} Q${x + lean * 0.5 + 2} ${groundY - height * 0.5} ${x + 2.5} ${groundY} Z" fill="#f4f0e6"/>
      ${marks.join("")}
      ${clusters.join("")}
      <g stroke="none">${clusters.slice(0, 4).map((c) => c.replace(/fill="[^"]+"/, 'fill="#c3e08c"').replace(/rx="([\d.]+)"/, (m, r) => `rx="${(r * 0.35).toFixed(1)}"`).replace(/ry="([\d.]+)"/, (m, r) => `ry="${(r * 0.3).toFixed(1)}"`)).join("")}</g>
      ${droops.join("")}
    </g>`;
  }

  // A weeping willow leaning over the river.
  function willow(x, groundY, random) {
    const strands = [];
    for (let i = 0; i < 22; i += 1) {
      const sx = x - 26 + random() * 52;
      const sy = groundY - 62 + random() * 18;
      const len = 30 + random() * 26;
      strands.push(`<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} q${((random() - 0.5) * 10).toFixed(1)} ${(len * 0.5).toFixed(1)} ${((random() - 0.5) * 6).toFixed(1)} ${len.toFixed(1)}" stroke="${["#6fa64e", "#88bb5e", "#5c9440"][i % 3]}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
    }
    return `<g class="epilogue-tree" stroke="${INK}" stroke-width="1.1">
      <path d="M${x - 4} ${groundY} C${x - 2} ${groundY - 20} ${x - 8} ${groundY - 40} ${x - 2} ${groundY - 58} L${x + 3} ${groundY - 58} C${x} ${groundY - 40} ${x + 6} ${groundY - 20} ${x + 5} ${groundY} Z" fill="#6b4a32"/>
      <ellipse cx="${x}" cy="${groundY - 62}" rx="32" ry="16" fill="#79ad56"/>
      ${strands.join("")}
    </g>`;
  }

  function haystack(x, groundY, scale) {
    return `<g stroke="${INK}" stroke-width="1" stroke-linejoin="round">
      <path d="M${x - 10 * scale} ${groundY} C${x - 10 * scale} ${groundY - 14 * scale} ${x - 4 * scale} ${groundY - 20 * scale} ${x} ${groundY - 21 * scale} C${x + 4 * scale} ${groundY - 20 * scale} ${x + 10 * scale} ${groundY - 14 * scale} ${x + 10 * scale} ${groundY} Z" fill="#d9b25a"/>
      <path d="M${x - 6 * scale} ${groundY - 4 * scale} q6 -3 12 0 M${x - 7 * scale} ${groundY - 10 * scale} q7 -3 14 0" fill="none" stroke="#a8823a" stroke-width="0.9"/>
      <path d="M${x} ${groundY - 21 * scale} v-5" stroke="#6b4a32" stroke-width="1.2"/>
    </g>`;
  }

  function reeds(random, x1, x2, y) {
    const blades = [];
    for (let x = x1; x < x2; x += 3 + random() * 4) {
      const h = 8 + random() * 10;
      blades.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(random() * 3).toFixed(1)} ${(-h / 2).toFixed(1)} ${(random() * 4 - 1).toFixed(1)} ${(-h).toFixed(1)}" />`);
      if (random() < 0.25) {
        blades.push(`<ellipse cx="${(x + 2).toFixed(1)}" cy="${(y - h).toFixed(1)}" rx="1.3" ry="3" fill="#7a5530" stroke="none"/>`);
      }
    }
    return `<g stroke="#4f7d3c" stroke-width="1.3" fill="none" stroke-linecap="round">${blades.join("")}</g>`;
  }



  // Both figures are drawn as single continuous silhouettes (so shoulders,
  // arms and bodies read as one connected shape), with folds, lacing and
  // embroidery added inside as fine lines. Drawing order matters: her body,
  // then his body (his arm wraps around her back), then her head resting on
  // his shoulder, then his head.

  function raskolnikovLower() {
    return `
      <!-- neck: tapered, shaded under the hairline -->
      <path d="M403 270 C403 266 423 266 423 270 C424 282 426 292 429 299 L397 299 C400 292 402 282 403 270 Z" fill="#dcb892"/>
      <path d="M404 274 C410 279 416 279 422 274" fill="none" stroke="#b98f68" stroke-width="2.4" opacity="0.6"/>
      <path d="M413 280 V296" fill="none" stroke="#c9a27c" stroke-width="1"/>
      <!-- loose dark trousers, seated -->
      <path d="M338 446 C334 424 350 410 372 408 L458 408 C474 414 482 430 478 448 C440 460 372 460 338 446 Z" fill="url(#ep-trousers)"/>
      <path d="M368 418 C372 432 368 446 362 456 M444 416 C448 430 452 444 458 454" fill="none" stroke="#283040" stroke-width="1.4"/>
      <!-- boot -->
      <path d="M318 454 C312 440 322 432 338 434 L350 440 L350 458 C336 462 324 462 318 454 Z" fill="#3a2a1c"/>`;
  }

  function sonyaBody() {
    return `
      <!-- neck, angled toward him -->
      <path d="M500 324 C498 314 498 306 490 300 L503 294 C510 302 515 312 515 324 Z" fill="#ecd3b0"/>
      <!-- one silhouette: puff sleeves, shoulders, bodice, resting arm, full skirt -->
      <path d="M468 454
               C464 426 476 404 494 396
               C491 380 489 364 488 350
               C477 348 472 330 482 322
               C488 316 498 318 503 322
               C510 319 520 318 528 319
               C534 316 546 316 552 322
               C562 330 560 346 550 350
               C556 364 560 380 556 396
               C552 401 546 401 543 396
               C544 384 542 370 538 360
               C540 374 540 386 538 396
               C560 404 580 426 588 454
               C548 468 500 468 468 454 Z" fill="url(#ep-dress)"/>
      <!-- bodice shading, seams and back lacing -->
      <path d="M492 352 C490 368 492 382 494 394" fill="none" stroke="#b39a6c" stroke-width="5" opacity="0.45"/>
      <path d="M512 324 L512 392" fill="none" stroke="#bfa477" stroke-width="1.2"/>
      <path d="M507 332 L517 339 L507 346 L517 353 L507 360 L517 367 L507 374 L517 381" fill="none" stroke="#8c6c40" stroke-width="1.1"/>
      <path d="M486 326 C489 334 490 342 489 348 M478 330 C482 336 484 342 484 346 M548 324 C546 332 545 340 546 348 M556 330 C552 336 551 342 551 346" fill="none" stroke="#c8ae80" stroke-width="1.1"/>
      <path d="M489 350 C493 348 497 348 500 351 M538 350 C542 347 546 347 550 350" fill="none" stroke="#c8ae80" stroke-width="1.2"/>
      <!-- skirt folds and ruffled hem -->
      <path d="M484 446 C486 424 492 408 502 400 M520 400 C524 418 526 438 526 460 M560 448 C556 428 548 412 538 402" fill="none" stroke="#bfa477" stroke-width="1.3"/>
      <path d="M470 454 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0" fill="none" stroke="#bfa477" stroke-width="1.3"/>
      <!-- hand resting on her lap -->
      <path d="M543 394 C544 402 554 404 557 396" fill="#ecd3b0" stroke-width="1.2"/>
      <!-- pale-blue sash with a bow at the back of the waist -->
      <path d="M493 390 C508 396 524 396 539 390 L540 399 C524 406 508 406 492 399 Z" fill="#9cc0e2" stroke-width="1.4"/>
      <path d="M512 395 C503 386 492 388 494 396 C496 403 506 402 512 397 Z" fill="#b4d1ec" stroke-width="1.3"/>
      <path d="M512 395 C521 386 532 388 530 396 C528 403 518 402 512 397 Z" fill="#b4d1ec" stroke-width="1.3"/>
      <circle cx="512" cy="396" r="3" fill="#9cc0e2" stroke-width="1.2"/>
      <path d="M510 399 C508 410 504 420 499 428 L505 430 C509 421 512 411 512 401 Z" fill="#9cc0e2" stroke-width="1.2"/>
      <path d="M514 399 C517 410 521 418 527 426 L521 429 C516 420 513 411 513 401 Z" fill="#b4d1ec" stroke-width="1.2"/>`;
  }

  function raskolnikovBody() {
    return `
      <!-- one silhouette: hanging left arm, shoulders, torso, and the right arm
           bending at the elbow to wrap around Sonya's back -->
      <path d="M347 438
               C333 412 333 362 347 324
               C355 308 375 299 397 297
               C405 300 421 300 429 297
               C447 300 463 306 471 320
               C481 334 491 348 503 357
               C515 363 529 364 541 362
               C548 362 551 370 546 373
               C534 377 518 376 506 372
               C494 366 484 356 476 346
               C474 378 472 410 468 434
               C440 442 384 442 354 436
               C352 438 350 439 347 438 Z" fill="url(#ep-shirt)"/>
      <!-- the arm's inner edge and fabric folds (fine lines, not outlines) -->
      <path d="M356 328 C351 360 351 400 355 432" fill="none" stroke="#c9bda4" stroke-width="1.6"/>
      <path d="M386 312 C380 340 386 372 382 400 M438 312 C446 338 442 372 448 400" fill="none" stroke="#d3c6ac" stroke-width="1.3"/>
      <path d="M404 330 C398 350 402 372 398 392 M424 336 C430 356 426 376 430 396" fill="none" stroke="#e0d5bf" stroke-width="1.1"/>
      <path d="M370 318 C384 312 400 310 412 310 C428 310 446 314 458 322" fill="none" stroke="#ddd1b9" stroke-width="1.2"/>
      <path d="M478 332 C486 344 496 354 506 360" fill="none" stroke="#d8ccb4" stroke-width="1.3"/>
      <path d="M486 350 C490 356 494 360 500 364" fill="none" stroke="#c9bda4" stroke-width="1.2"/>
      <!-- red sash with tassels, and the embroidered hem below it -->
      <!-- embroidered hem below the sash -->
      <path d="M356 414 C388 422 432 422 470 414 L469 432 C432 440 388 440 356 432 Z" fill="#f8f3e6" stroke="none"/>
      <path d="M358 418 C390 425 430 425 468 418 M358 430 C390 437 430 437 468 430" fill="none" stroke="#b3302a" stroke-width="1"/>
      ${folkBand(362, 464, 425, { size: 2.6 })}
      <!-- woven red sash, knotted on his left side with fringed tassels -->
      <path d="M356 402 C388 410 432 410 470 402 L470 414 C432 422 388 422 356 414 Z" fill="#b3302a" stroke-width="1.4"/>
      <path d="M357 406 C389 413 431 413 469 406 M357 410 C389 417 431 417 469 410" fill="none" stroke="#8a2018" stroke-width="0.8"/>
      <path d="M360 408 C392 415 428 415 466 408" fill="none" stroke="#e8b34a" stroke-width="0.9" stroke-dasharray="2 3"/>
      <ellipse cx="366" cy="409" rx="5" ry="4.5" fill="#a82a22" stroke-width="1.2"/>
      <path d="M363 412 C360 420 358 428 359 436 M368 412 C368 420 369 428 371 436" fill="none" stroke="#b3302a" stroke-width="2.6"/>
      <path d="M356 436 l1 6 M358 436 l0 7 M360 436 l-1 6 M369 436 l1 6 M371 436 l0 7 M373 436 l-1 6" stroke="#b3302a" stroke-width="1"/>
      <!-- embroidered cuff on the hanging arm, and his hand at her waist -->
      <path d="M337 424 C343 430 351 430 356 426" fill="none" stroke="#b3302a" stroke-width="2.6"/>
      <path d="M536 362 C536 368 538 372 540 374" fill="none" stroke="#b3302a" stroke-width="2.4"/>
      <path d="M540 361 C548 358 556 362 555 369 C554 375 546 376 542 373 Z" fill="#e2c19c" stroke-width="1.3"/>
      <path d="M547 362 C550 365 551 368 550 372" fill="none" stroke="#b98f68" stroke-width="1"/>
      <!-- embroidered stand collar -->
      <path d="M396 297 C405 303 421 303 430 297 L431 306 C421 312 405 312 395 306 Z" fill="#b3302a" stroke-width="1.3"/>
      ${folkBand(399, 428, 303, { diamond: "#f1d28a", dot: "#f8f3e6", zigzag: false, size: 2 })}`;
  }

  // Sonya's hair, drawn the way an illustrator would: a soft shaded mass for
  // volume, then many very fine strands that follow the same flow inside it,
  // lighter on top and darker underneath, with tapered tips that separate
  // into wisps. The small blue bow is drawn last so it sits on top.
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => n.toFixed(1);

  // A hair mass defined by an upper and a lower cubic curve.
  function hairMass(upper, lower, fill) {
    const [p0, p1, p2, p3] = upper;
    const [q0, q1, q2, q3] = lower;
    return `<path d="M${fmt(p0[0])} ${fmt(p0[1])} C${fmt(p1[0])} ${fmt(p1[1])} ${fmt(p2[0])} ${fmt(p2[1])} ${fmt(p3[0])} ${fmt(p3[1])}
      L${fmt(q3[0])} ${fmt(q3[1])} C${fmt(q2[0])} ${fmt(q2[1])} ${fmt(q1[0])} ${fmt(q1[1])} ${fmt(q0[0])} ${fmt(q0[1])} Z" fill="${fill}" stroke="none"/>`;
  }

  // Fine strands interpolated between the mass's two edges.
  function hairFlow(random, upper, lower, { count, tipJitter, waveJitter, light, dark, mid, vertical = false }) {
    const strands = [];
    for (let i = 0; i < count; i += 1) {
      const f = Math.min(1, Math.max(0, (i + random() * 0.8) / count));
      const pts = upper.map((p, k) => [lerp(p[0], lower[k][0], f), lerp(p[1], lower[k][1], f)]);
      pts[1][1] += (random() - 0.5) * waveJitter;
      pts[2][1] += (random() - 0.5) * waveJitter;
      if (vertical) {
        pts[3][1] += (random() - 0.6) * tipJitter;
        pts[3][0] += (random() - 0.5) * tipJitter * 0.25;
      } else {
        pts[3][0] += (random() - 0.6) * tipJitter;
        pts[3][1] += (random() - 0.5) * tipJitter * 0.35;
      }
      const tone = f < 0.3 ? light : f > 0.7 ? dark : mid;
      const color = tone[Math.floor(random() * tone.length)];
      strands.push(`<path d="M${fmt(pts[0][0])} ${fmt(pts[0][1])} C${fmt(pts[1][0])} ${fmt(pts[1][1])} ${fmt(pts[2][0])} ${fmt(pts[2][1])} ${fmt(pts[3][0])} ${fmt(pts[3][1])}" stroke="${color}" stroke-width="${(0.45 + random() * 0.8).toFixed(2)}"/>`);
    }
    return strands.join("");
  }

  const HAIR_LIGHT = ["#f6dc8a", "#fbe7a6", "#f0ce6c", "#eec65e"];
  const HAIR_MID = ["#e4b448", "#dcaa42", "#e8bf58", "#d9a640"];
  const HAIR_DARK = ["#c8902e", "#b07c26", "#bf8a2c", "#a87224"];

  // Long blonde hair lying flat down her back, ending just above her sash.
  // Drawn before his arm, so his arm wraps around her over the hair.
  function sonyaHairFall() {
    const random = createRandom(58);
    const left = [[478, 302], [476, 326], [482, 354], [489, 384]];
    const right = [[507, 300], [518, 324], [526, 352], [531, 380]];
    return `
      <g class="epilogue-hair epilogue-hair--fall" fill="none" stroke-linecap="round" stroke="none">
        <path d="M478 302 C476 326 482 354 489 384 C496 388 504 386 510 389 C518 385 526 386 531 380 C526 352 518 324 507 300 C498 296 486 296 478 302 Z" fill="url(#ep-hair-fall)" stroke="${INK}" stroke-width="1.6"/>
        ${hairFlow(random, left, right, { count: 150, tipJitter: 9, waveJitter: 3, light: HAIR_LIGHT, mid: HAIR_MID, dark: HAIR_DARK, vertical: true })}
        <path d="M486 306 C484 330 488 356 494 380 M500 304 C504 330 506 356 508 384" fill="none" stroke="#fbe7a6" stroke-width="1.4" opacity="0.8"/>
        <path d="M494 308 C494 334 498 358 502 386 M514 312 C518 336 520 360 522 382" fill="none" stroke="#b07c26" stroke-width="1" opacity="0.7"/>
      </g>`;
  }

  // Her head resting against his shoulder, hair combed down toward the
  // back, and the small blue bow on top of the hair.
  function sonyaHead() {
    const random = createRandom(77);
    const head = { x: 488, y: 294 };
    const capStrands = [];
    const capTones = ["#c8902e", "#d9a640", "#e4b448", "#b07c26", "#f0ce6c", "#e8bf58"];
    for (let i = 0; i < 48; i += 1) {
      const t = i / 47;
      const sx = head.x - 15 + t * 30;
      capStrands.push(`<path d="M${fmt(head.x - 4 + t * 8)} ${fmt(head.y - 18)} Q${fmt(sx + 1)} ${fmt(head.y - 4)} ${fmt(sx + 4)} ${fmt(head.y + 16 + random() * 3)}" stroke="${capTones[i % capTones.length]}" stroke-width="${(0.45 + random() * 0.6).toFixed(2)}"/>`);
    }
    return `
      <g transform="rotate(-22 488 296)">
        <ellipse cx="488" cy="294" rx="16" ry="18" fill="url(#ep-hair)"/>
        <clipPath id="ep-her-head-clip"><ellipse cx="488" cy="294" rx="16" ry="18"/></clipPath>
        <g clip-path="url(#ep-her-head-clip)" fill="none" stroke-linecap="round" stroke="none">${capStrands.join("")}</g>
        <path d="M480 279 C484 276 490 275 494 277" fill="none" stroke="#fbe7a6" stroke-width="1.6" stroke-linecap="round"/>
      </g>
      <!-- small pale-blue bow on top of the hair at the back of her head -->
      <g transform="rotate(-14 494 300)" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round">
        <path d="M494 300 C487 293 480 296 482 302 C484 307 490 305 494 302 Z" fill="#b4d1ec"/>
        <path d="M494 300 C501 293 508 296 506 302 C504 307 498 305 494 302 Z" fill="#9cc0e2"/>
        <path d="M486 297 C488 299 490 300 492 300 M502 297 C500 299 498 300 496 300" fill="none" stroke="#7ea6cf" stroke-width="0.8"/>
        <path d="M493 302 L489 311 L492 310 L494 303 Z M495 302 L499 311 L496 310 Z" fill="#9cc0e2"/>
        <circle cx="494" cy="301" r="2" fill="#9cc0e2"/>
      </g>`;
  }

  // Back of his head: hair drawn as strands swirling out from a crown whorl,
  // with uneven tufts at the nape and over the ears.
  function raskolnikovHead() {
    const random = createRandom(512);
    const crown = { x: 416, y: 236 };
    const strands = [];
    const tones = ["#2e1c12", "#3d2618", "#523422", "#6b4630", "#24150c"];
    for (let i = 0; i < 46; i += 1) {
      const angle = (i / 46) * Math.PI * 2 + random() * 0.2;
      const length = 18 + random() * 14;
      const ex = crown.x + Math.cos(angle) * length * 0.95;
      const ey = crown.y + Math.sin(angle) * length * 1.15 + 6;
      const cx = crown.x + Math.cos(angle + 0.3) * length * 0.55;
      const cy = crown.y + Math.sin(angle + 0.3) * length * 0.6 + 4;
      strands.push(`<path d="M${(crown.x + Math.cos(angle) * 2).toFixed(1)} ${(crown.y + Math.sin(angle) * 2).toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${tones[i % tones.length]}" stroke-width="${(1 + random() * 1.3).toFixed(1)}"/>`);
    }
    return `
      <g transform="translate(1 10) rotate(8 413 250)">
        <ellipse cx="391.5" cy="257" rx="3.8" ry="6" fill="#dcb892"/>
        <ellipse cx="434.5" cy="257" rx="3.8" ry="6" fill="#dcb892"/>
        <path d="M390.5 254 C390 233 400 222 413 222 C426 222 436 233 435.5 254 C435.5 262 433 268 429 272 L426 268 L424 274 L420 269 L417 275 L413 270 L409 275 L406 269 L402 274 L400 268 L397 272 C393 268 390.5 262 390.5 254 Z" fill="url(#ep-hair-dark)"/>
        <g fill="none" stroke-linecap="round" stroke="none">
          <clipPath id="ep-his-hair-clip"><path d="M390.5 254 C390 233 400 222 413 222 C426 222 436 233 435.5 254 C435.5 262 433 268 429 272 L426 268 L424 274 L420 269 L417 275 L413 270 L409 275 L406 269 L402 274 L400 268 L397 272 C393 268 390.5 262 390.5 254 Z"/></clipPath>
          <g clip-path="url(#ep-his-hair-clip)">${strands.join("")}</g>
        </g>
        <path d="M399 232 C404 228 409 226 414 226" fill="none" stroke="#8a6044" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
        <path d="M390 250 C388 246 389 242 391 240 M436 250 C438 246 437 242 435 240" fill="none" stroke="#3d2618" stroke-width="1.6" stroke-linecap="round"/>
      </g>`;
  }

  // Thin golden highlights along the edges facing the sun (backlighting).
  function rimLights() {
    return `
    <g fill="none" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round" opacity="0.95">
      <path d="M395 230 C405 224 425 223 436 235"/>
      <path d="M356 312 C370 301 386 298 398 298"/>
      <path d="M430 298 C448 301 462 308 470 320"/>
      <path d="M480 286 C486 278 498 278 504 286"/>
      <path d="M528 319 C536 316 546 316 552 322"/>
      <path d="M506 398 C526 396 552 404 566 414"/>
      <path d="M530 304 C548 310 566 306 586 298" stroke-width="1.8"/>
    </g>`;
  }

  function createEpilogueSvg() {
    const random = createRandom(1866);

    return `
<svg class="epilogue-scene" viewBox="0 0 900 560" role="img" aria-label="Sonya and Raskolnikov sit side by side in the long grass on a hilltop at sunset, seen from behind. She rests her head on his shoulder and his arm is around her waist; sunlight streams around them and the wind lifts her blonde hair.">
  <defs>
    <linearGradient id="ep-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2c3473"/>
      <stop offset="0.28" stop-color="#5f5aa4"/>
      <stop offset="0.45" stop-color="#b878a6"/>
      <stop offset="0.56" stop-color="#ef9a7a"/>
      <stop offset="0.63" stop-color="#f9c977"/>
      <stop offset="0.68" stop-color="#fde8b0"/>
    </linearGradient>
    <radialGradient id="ep-sun-glow" cx="${SUN.x}" cy="${SUN.y}" r="300" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fffbe8"/>
      <stop offset="0.18" stop-color="#ffeab0" stop-opacity="0.9"/>
      <stop offset="0.5" stop-color="#ffc77a" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#ffb070" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ep-ray-fade" cx="${SUN.x}" cy="${SUN.y}" r="560" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff4cc" stop-opacity="0.9"/>
      <stop offset="0.6" stop-color="#ffe6a8" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ep-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8cc85e"/>
      <stop offset="0.35" stop-color="#5f9f45"/>
      <stop offset="1" stop-color="#2f6a2f"/>
    </linearGradient>
    <linearGradient id="ep-far-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a894c4"/>
      <stop offset="1" stop-color="#c8a9b8"/>
    </linearGradient>
    <linearGradient id="ep-mid-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9aa98a"/>
      <stop offset="1" stop-color="#7f9a6c"/>
    </linearGradient>
    <linearGradient id="ep-river" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5f8fc4"/>
      <stop offset="0.55" stop-color="#a9c7e6"/>
      <stop offset="0.85" stop-color="#ffe7aa"/>
      <stop offset="1" stop-color="#fff3cc"/>
    </linearGradient>
    <linearGradient id="ep-dress" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f1e2c0"/>
      <stop offset="1" stop-color="#cfb68a"/>
    </linearGradient>
    <linearGradient id="ep-bodice" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ecd9b2"/>
      <stop offset="0.5" stop-color="#c9ad7e"/>
      <stop offset="1" stop-color="#e6d2aa"/>
    </linearGradient>
    <linearGradient id="ep-shirt" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fbf7ec"/>
      <stop offset="0.5" stop-color="#ddd2bc"/>
      <stop offset="1" stop-color="#f7f0e0"/>
    </linearGradient>
    <linearGradient id="ep-trousers" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4d566c"/>
      <stop offset="1" stop-color="#323a4c"/>
    </linearGradient>
    <linearGradient id="ep-hair" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#c8902e"/>
      <stop offset="0.45" stop-color="#e4b448"/>
      <stop offset="1" stop-color="#f3d27a"/>
    </linearGradient>
    <linearGradient id="ep-hair-fall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8bf58"/>
      <stop offset="0.6" stop-color="#d9a640"/>
      <stop offset="1" stop-color="#c08a30"/>
    </linearGradient>
    <radialGradient id="ep-hair-dark" cx="0.5" cy="0.2" r="0.8">
      <stop offset="0" stop-color="#6a4530"/>
      <stop offset="1" stop-color="#3a2416"/>
    </radialGradient>
    <linearGradient id="ep-cloud" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c79ac0"/>
      <stop offset="1" stop-color="#ffc996"/>
    </linearGradient>
    <filter id="ep-soft" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="5"/>
    </filter>
    <filter id="ep-halo" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="grown"/>
      <feGaussianBlur in="grown" stdDeviation="3.5" result="soft"/>
      <feFlood flood-color="#ffd27a" flood-opacity="0.9" result="gold"/>
      <feComposite in="gold" in2="soft" operator="in" result="halo"/>
      <feMerge><feMergeNode in="halo"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <radialGradient id="ep-vignette" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.6" stop-color="#2a1830" stop-opacity="0"/>
      <stop offset="1" stop-color="#2a1830" stop-opacity="0.35"/>
    </radialGradient>
  </defs>

  <!-- sky, soft rays, sun -->
  <rect width="900" height="560" fill="url(#ep-sky)"/>
  <g class="epilogue-rays" fill="url(#ep-ray-fade)" filter="url(#ep-soft)">${buildRays()}</g>
  <circle cx="${SUN.x}" cy="${SUN.y}" r="300" fill="url(#ep-sun-glow)"/>
  <circle class="epilogue-sun" cx="${SUN.x}" cy="${SUN.y}" r="54" fill="#fff8de"/>

  <!-- clouds lit from below -->
  <g class="epilogue-clouds" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">
    <path d="M90 168 C92 150 116 142 132 152 C140 136 168 134 178 150 C196 144 214 156 210 170 C214 182 200 188 186 186 L104 186 C88 186 82 176 90 168 Z" fill="url(#ep-cloud)"/>
    <path d="M100 182 C140 186 170 186 200 180" fill="none" stroke="#ffe0a8" stroke-width="2.4"/>
    <path d="M664 118 C668 100 694 94 708 106 C718 92 746 92 756 108 C776 104 790 118 784 130 C786 142 772 146 760 144 L684 144 C668 144 660 132 664 118 Z" fill="url(#ep-cloud)"/>
    <path d="M676 140 C710 144 740 144 774 138" fill="none" stroke="#ffe0a8" stroke-width="2.4"/>
    <path d="M250 96 C254 86 270 82 280 90 C288 82 304 84 308 94 C318 94 324 102 320 108 L260 108 C250 108 246 102 250 96 Z" fill="url(#ep-cloud)" opacity="0.9"/>
  </g>

  <!-- distant birds -->
  <g fill="none" stroke="#4a3258" stroke-width="2" stroke-linecap="round">
    <path class="epilogue-bird" d="M170 236 q7 -6 14 0 q7 -6 14 0"/>
    <path class="epilogue-bird epilogue-bird--late" d="M640 206 q6 -5 12 0 q6 -5 12 0"/>
    <path class="epilogue-bird" d="M680 226 q4 -4 8 0 q4 -4 8 0" style="animation-delay:-3s"/>
  </g>

  <!-- far hills fading into haze -->
  <path d="M0 336 C80 318 150 322 220 332 C300 316 380 320 450 334 C540 318 640 316 720 330 C790 320 850 322 900 330 L900 372 L0 372 Z" fill="url(#ep-far-hill)" stroke="${INK}" stroke-width="1.4" opacity="0.95"/>
  <!-- spruce taiga along the far hills -->
  ${spruceForest(createRandom(7), 560, 900, 334, 12, 22, "#5d7a6a")}
  ${spruceForest(createRandom(8), 0, 90, 336, 10, 20, "#5d7a6a")}
  <!-- the village on the far bank: church and log izbas -->
  ${russianChurch(118, 352)}
  ${izba(72, 354, 1, 0)}
  ${izba(212, 354, 0.9, -2)}
  ${izba(246, 356, 0.8, -4)}
  <!-- nearer fields -->
  <path d="M0 360 C140 350 300 356 450 360 C600 352 760 352 900 362 L900 400 L0 400 Z" fill="url(#ep-mid-hill)" stroke="${INK}" stroke-width="1.4"/>
  <!-- the river winding toward us, catching the sun -->
  <path d="M520 352 C470 356 420 360 360 366 C290 374 210 386 140 400 C90 410 40 414 0 416 L0 398 C50 396 110 388 170 376 C250 362 330 356 410 352 C450 350 490 350 520 352 Z" fill="url(#ep-river)" stroke="${INK}" stroke-width="1.6"/>
  <g class="epilogue-glint" stroke="#fffbe6" stroke-linecap="round">
    <path d="M440 354 h40" stroke-width="2.6"/>
    <path d="M380 362 h34" stroke-width="2.2"/>
    <path d="M300 372 h28" stroke-width="2"/>
    <path d="M210 386 h22" stroke-width="1.8"/>
  </g>
  <!-- haystacks, furrows, an izba and the birch grove on the right bank -->
  <g fill="none" stroke="#6f8a5a" stroke-width="1" opacity="0.7">
    <path d="M560 372 C640 368 720 368 800 374 M580 382 C660 378 740 378 840 384 M600 392 C680 388 760 388 880 394"/>
  </g>
  ${haystack(640, 386, 1)}
  ${haystack(668, 390, 0.8)}
  ${haystack(712, 384, 0.9)}
  ${izba(744, 380, 0.9, -1)}
  ${birch(808, 410, 96, 6, createRandom(11))}
  ${birch(840, 414, 112, -4, createRandom(12))}
  ${birch(866, 408, 84, 8, createRandom(13))}
  ${birch(786, 404, 70, -6, createRandom(14))}
  <!-- willow and reeds on the river bank, and a small rowing boat -->
  ${willow(60, 412, createRandom(21))}
  ${reeds(createRandom(22), 100, 220, 396)}
  ${reeds(createRandom(23), 300, 380, 372)}
  <g stroke="${INK}" stroke-width="1.2" stroke-linejoin="round">
    <path d="M250 380 L282 380 L276 386 L256 386 Z" fill="#7a4a2a"/>
    <path d="M262 380 L270 370" stroke-width="1.4"/>
  </g>
  <!-- the hill they sit on, with a warm lit crest -->
  <path d="M0 560 L0 464 C140 432 300 418 450 418 C600 418 740 428 900 462 L900 560 Z" fill="url(#ep-hill)" stroke="${INK}" stroke-width="2.6"/>
  <path d="M60 456 C200 428 330 420 450 420 C580 420 700 428 840 452" fill="none" stroke="#ffe7a3" stroke-width="5" opacity="0.65"/>

  <!-- warm light washing over the landscape -->
  <rect width="900" height="560" fill="url(#ep-sun-glow)" opacity="0.18" style="mix-blend-mode:screen"/>

  <!-- grass behind them -->
  ${buildGrass(random, { count: 110, minHeight: 16, maxHeight: 40, yJitter: 26, yOffset: -6, width: 2.2, fills: ["#5f9f45", "#79b856", "#97ca66", "#b6d978"] })}

  <!-- the two of them, haloed by the low sun -->
  <g filter="url(#ep-halo)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    ${raskolnikovLower()}
    ${sonyaBody()}
    ${sonyaHairFall()}
    ${raskolnikovBody()}
    ${sonyaHead()}
    ${raskolnikovHead()}
  </g>

  <!-- long grass and wildflowers in front, hiding where they sit -->
  ${buildGrass(random, { count: 90, minHeight: 22, maxHeight: 46, yJitter: 16, yOffset: 40, width: 2.8, fills: ["#3f7c34", "#4f9140", "#66a84c", "#86c262", "#a9d36e"], xMin: 310, xMax: 620 })}
  ${buildGrass(random, { count: 120, minHeight: 40, maxHeight: 92, yJitter: 110, yOffset: 30, width: 3.4, fills: ["#2f6a2f", "#3f7c34", "#4f9140", "#66a84c", "#86c262", "#c9da7a"], xMin: 0, xMax: 330 })}
  ${buildGrass(random, { count: 120, minHeight: 40, maxHeight: 92, yJitter: 110, yOffset: 30, width: 3.4, fills: ["#2f6a2f", "#3f7c34", "#4f9140", "#66a84c", "#86c262", "#c9da7a"], xMin: 600, xMax: 900 })}
  ${buildGrass(random, { count: 70, minHeight: 30, maxHeight: 70, yJitter: 60, yOffset: 84, width: 3.4, fills: ["#2f6a2f", "#3f7c34", "#4f9140", "#66a84c"], xMin: 300, xMax: 640 })}
  <g stroke="none">${buildFlowers(random)}</g>

  <g fill="#fff4c4">${buildMotes(random)}</g>

  <rect width="900" height="560" fill="url(#ep-vignette)"/>
</svg>`;
  }

  globalScope.EpilogueScene = Object.freeze({ createEpilogueSvg });
})(window);
