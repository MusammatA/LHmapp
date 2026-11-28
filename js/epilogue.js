(function attachEpilogueScene(globalScope) {
  // The epilogue painting: Sonya and Raskolnikov seen from behind, sitting in
  // the long grass on a hilltop above the river at sunset. Sun rays fan out
  // toward the viewer and rim-light the two of them; Sonya's blonde hair and
  // the grass move in the wind. Drawn on a 900 x 560 grid in the site's
  // inked cartoon style. Motion is in css/styles.css (.epilogue-scene ...).
  const INK = "#2a1c12";
  const SUN = { x: 452, y: 352 };

  // Seeded random so the grass looks the same every time it is drawn.
  function createRandom(seed) {
    let value = seed;
    return () => {
      value = (value * 16807) % 2147483647;
      return (value - 1) / 2147483646;
    };
  }

  function hillY(x) {
    // Top edge of the foreground hill (matches the hill path below).
    const t = x / 900;
    return 470 - Math.sin(t * Math.PI) * 62 + Math.max(0, t - 0.6) * 60;
  }

  function buildRays() {
    const rays = [];
    const count = 22;

    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2;
      const spread = 0.055 + (index % 3) * 0.02;
      const reach = 1100;
      const x1 = SUN.x + Math.cos(angle - spread) * reach;
      const y1 = SUN.y + Math.sin(angle - spread) * reach;
      const x2 = SUN.x + Math.cos(angle + spread) * reach;
      const y2 = SUN.y + Math.sin(angle + spread) * reach;
      rays.push(`<polygon points="${SUN.x},${SUN.y} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" opacity="${index % 2 ? 0.55 : 0.9}"/>`);
    }

    return rays.join("");
  }

  function buildGrass(random, count, minHeight, maxHeight, yOffset, colors) {
    const blades = [];

    for (let index = 0; index < count; index += 1) {
      const x = random() * 900;
      const baseY = hillY(x) + yOffset + random() * 90;
      const height = minHeight + random() * (maxHeight - minHeight);
      const lean = (random() - 0.35) * 26;
      const color = colors[Math.floor(random() * colors.length)];
      const group = index % 3;
      blades.push({
        group,
        path: `<path d="M${x.toFixed(1)} ${baseY.toFixed(1)} Q${(x + lean * 0.3).toFixed(1)} ${(baseY - height * 0.6).toFixed(1)} ${(x + lean).toFixed(1)} ${(baseY - height).toFixed(1)}" stroke="${color}"/>`
      });
    }

    return [0, 1, 2].map((group) => `<g class="epilogue-grass epilogue-grass--${group}">${blades.filter((blade) => blade.group === group).map((blade) => blade.path).join("")}</g>`).join("");
  }

  function buildMotes(random) {
    const motes = [];

    for (let index = 0; index < 14; index += 1) {
      const x = 260 + random() * 420;
      const y = 250 + random() * 170;
      motes.push(`<circle class="epilogue-mote" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.2 + random() * 1.8).toFixed(1)}" style="animation-delay:${(-random() * 6).toFixed(2)}s"/>`);
    }

    return motes.join("");
  }

  // Raskolnikov from behind: dark hair, white kosovorotka with red
  // embroidery and sash, loose dark trousers, boots.
  function raskolnikov() {
    return `
      <!-- trousers, seated -->
      <path d="M352 432 Q350 402 372 394 L438 394 Q456 402 452 432 Q404 442 352 432 Z" fill="#3f4656"/>
      <path d="M372 404 Q376 420 370 432 M430 404 Q428 420 436 432" fill="none" stroke="#2c313d" stroke-width="2"/>
      <!-- boot peeking out on the left -->
      <path d="M338 436 Q336 424 350 424 L360 430 L358 440 Q346 442 338 436 Z" fill="#2a211a"/>
      <!-- shirt body -->
      <path d="M374 404 Q366 366 370 340 Q378 322 405 319 Q432 322 440 340 Q444 366 436 404 Z" fill="#f6f1e4"/>
      <path d="M390 334 Q388 366 392 398 M418 334 Q421 366 416 398" fill="none" stroke="#ddd3bd" stroke-width="2"/>
      <!-- embroidered hem -->
      <path d="M372 396 L438 396 L437 406 L373 406 Z" fill="#f6f1e4"/>
      <path d="M375 401 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3" fill="none" stroke="#b3302a" stroke-width="1.8"/>
      <!-- red sash with tassel -->
      <path d="M371 384 Q405 390 440 384 L440 392 Q405 398 371 392 Z" fill="#b3302a"/>
      <path d="M372 390 Q366 402 368 414" fill="none" stroke="#b3302a" stroke-width="3"/>
      <path d="M365 412 l3 8 l4 -8" fill="#b3302a"/>
      <!-- arms: left hangs at his side, right reaches toward Sonya -->
      <path d="M371 344 Q358 372 360 402 L370 404 Q370 376 380 352 Z" fill="#f6f1e4"/>
      <path d="M436 342 Q452 360 462 384 L454 392 Q442 372 430 356 Z" fill="#f6f1e4"/>
      <!-- collar embroidery -->
      <path d="M392 324 Q405 330 418 324" fill="none" stroke="#b3302a" stroke-width="2.4"/>
      <!-- neck and head -->
      <rect x="399" y="306" width="12" height="16" rx="5" fill="#e6c9a6"/>
      <circle cx="405" cy="296" r="18" fill="#4a2f1f"/>
      <path d="M390 290 Q398 282 406 286 M404 282 Q414 280 420 290 M393 302 Q400 298 404 304" fill="none" stroke="#2f1e14" stroke-width="1.6"/>
      <ellipse cx="387.5" cy="298" rx="2.6" ry="4" fill="#e6c9a6"/>
      <ellipse cx="422.5" cy="298" rx="2.6" ry="4" fill="#e6c9a6"/>`;
  }

  // Sonya from behind: cream puffy dress spreading over the grass, puff
  // sleeves, long blonde hair blowing to the right; she leans toward him.
  function sonya() {
    return `
      <!-- skirt spreading on the grass -->
      <path d="M440 436 Q444 396 466 380 Q478 374 492 380 Q516 396 522 436 Q482 448 440 436 Z" fill="#f4e7c8"/>
      <path d="M454 434 Q458 404 470 388 M482 386 Q492 404 496 438 M508 434 Q502 408 492 392" fill="none" stroke="#dcc9a0" stroke-width="2"/>
      <path d="M440 436 q6 5 12 0 q6 5 12 0 q6 5 12 0 q6 5 12 0 q6 5 12 0 q6 5 12 0 q6 5 12 0" fill="none" stroke="#dcc9a0" stroke-width="2"/>
      <!-- bodice -->
      <path d="M460 384 Q456 350 462 338 Q474 330 488 338 Q494 350 490 384 Z" fill="#efe0bc"/>
      <path d="M461 378 Q475 382 490 378" fill="none" stroke="#c9b083" stroke-width="2"/>
      <!-- puff sleeves -->
      <ellipse cx="459" cy="344" rx="10" ry="9" fill="#f4e7c8"/>
      <ellipse cx="491" cy="344" rx="10" ry="9" fill="#f4e7c8"/>
      <path d="M454 352 Q446 368 444 384 L452 386 Q454 370 461 356 Z" fill="#efe0bc"/>
      <!-- head tilted toward Raskolnikov -->
      <g transform="rotate(-14 474 330)">
        <rect x="468" y="318" width="11" height="14" rx="5" fill="#ecd3b2"/>
        <circle cx="474" cy="308" r="15" fill="#e8c35a"/>
        <path d="M462 304 Q470 296 478 300 M474 296 Q484 296 488 306" fill="none" stroke="#c99a35" stroke-width="1.5"/>
      </g>
      <!-- long hair blowing in the wind -->
      <g class="epilogue-hair">
        <path d="M480 300 Q506 300 524 316 Q542 330 566 326 Q548 340 524 334 Q500 328 484 318 Z" fill="#edc95e"/>
        <path d="M482 310 Q508 316 528 334 Q546 350 570 348 Q550 360 526 352 Q502 340 484 326 Z" fill="#e2b748"/>
        <path d="M486 304 Q514 304 536 318" fill="none" stroke="#c99a35" stroke-width="1.6"/>
        <path d="M486 318 Q512 326 534 344" fill="none" stroke="#c99a35" stroke-width="1.6"/>
      </g>`;
  }

  function createEpilogueSvg() {
    const random = createRandom(1866);
    const figures = `${raskolnikov()}${sonya()}`;

    return `
<svg class="epilogue-scene" viewBox="0 0 900 560" role="img" aria-label="Sonya and Raskolnikov sit side by side on a grassy hilltop at sunset, seen from behind, as rays of sunlight stream around them and the wind blows Sonya’s hair.">
  <defs>
    <linearGradient id="epilogue-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a3a78"/>
      <stop offset="0.32" stop-color="#7a5a9a"/>
      <stop offset="0.55" stop-color="#e48a64"/>
      <stop offset="0.68" stop-color="#f7c46a"/>
      <stop offset="0.75" stop-color="#fde6a6"/>
    </linearGradient>
    <radialGradient id="epilogue-sun-glow" cx="${SUN.x}" cy="${SUN.y}" r="260" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fffbe6" stop-opacity="1"/>
      <stop offset="0.25" stop-color="#ffe29a" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="epilogue-ray-fade" cx="${SUN.x}" cy="${SUN.y}" r="620" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff4c8" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#fff4c8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="epilogue-hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7cbf5a"/>
      <stop offset="1" stop-color="#3f7c34"/>
    </linearGradient>
    <linearGradient id="epilogue-river" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#6aa6d6"/>
      <stop offset="0.5" stop-color="#ffe3a0"/>
      <stop offset="1" stop-color="#6aa6d6"/>
    </linearGradient>
    <filter id="epilogue-rim" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="grown"/>
      <feGaussianBlur in="grown" stdDeviation="5" result="soft"/>
      <feFlood flood-color="#ffe7a3" result="gold"/>
      <feComposite in="gold" in2="soft" operator="in" result="halo"/>
      <feMerge><feMergeNode in="halo"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <rect width="900" height="560" fill="url(#epilogue-sky)"/>

  <g class="epilogue-rays" fill="url(#epilogue-ray-fade)">${buildRays()}</g>
  <circle cx="${SUN.x}" cy="${SUN.y}" r="260" fill="url(#epilogue-sun-glow)"/>
  <circle class="epilogue-sun" cx="${SUN.x}" cy="${SUN.y}" r="62" fill="#fff6d2" stroke="#ffe08a" stroke-width="4"/>

  <!-- distant birds -->
  <g fill="none" stroke="#5a3f5a" stroke-width="2" stroke-linecap="round">
    <path class="epilogue-bird" d="M190 150 q8 -7 16 0 q8 -7 16 0"/>
    <path class="epilogue-bird epilogue-bird--late" d="M640 120 q6 -5 12 0 q6 -5 12 0"/>
  </g>

  <!-- the far bank, the river with the sun's reflection, distant huts -->
  <path d="M0 372 Q220 360 450 366 Q680 360 900 372 L900 404 L0 404 Z" fill="#9a8fb0"/>
  <path d="M0 392 Q300 384 450 388 Q620 384 900 394 L900 424 Q450 414 0 426 Z" fill="url(#epilogue-river)" stroke="${INK}" stroke-width="2"/>
  <path class="epilogue-glint" d="M420 400 h64 M430 408 h46 M440 416 h26" stroke="#fffbe6" stroke-width="3" stroke-linecap="round"/>
  <g stroke="${INK}" stroke-width="1.6" fill="#6b5a6a">
    <path d="M110 384 h18 v-10 l-9 -7 l-9 7 Z"/>
    <path d="M136 386 h14 v-8 l-7 -6 l-7 6 Z"/>
    <path d="M760 386 h16 v-9 l-8 -6 l-8 6 Z"/>
  </g>

  <!-- foreground hill -->
  <path d="M0 560 L0 470 C150 430 300 408 450 408 C600 408 700 420 900 470 L900 560 Z" fill="url(#epilogue-hill)" stroke="${INK}" stroke-width="3"/>
  <path d="M90 452 C220 420 330 410 450 410 C580 410 690 420 810 452" fill="none" stroke="#ffe7a3" stroke-width="4" opacity="0.7"/>

  <!-- grass behind the figures -->
  <g fill="none" stroke-width="2.4" stroke-linecap="round">
    ${buildGrass(random, 70, 18, 38, -40, ["#5c9e44", "#78b85a", "#9ccc6a"])}
  </g>

  <!-- Raskolnikov and Sonya, rim-lit by the sun -->
  <g class="epilogue-figures" filter="url(#epilogue-rim)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    ${figures}
  </g>

  <!-- long grass in front, swaying in the wind -->
  <g fill="none" stroke-width="2.8" stroke-linecap="round">
    ${buildGrass(random, 150, 34, 78, 6, ["#3f7c34", "#4f9140", "#66a84c", "#86c262", "#c9d77a"])}
  </g>

  <g fill="#fff6c8">${buildMotes(random)}</g>

  <!-- warm light washing back over the scene -->
  <rect width="900" height="560" fill="url(#epilogue-sun-glow)" opacity="0.25" style="mix-blend-mode:screen"/>
</svg>`;
  }

  globalScope.EpilogueScene = Object.freeze({ createEpilogueSvg });
})(window);
