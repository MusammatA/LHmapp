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

  function sonya() {
    return `
    <g class="epilogue-sonya">
      <!-- full skirt pooling in the grass -->
      <path d="M452 456 C450 424 466 398 494 388 L532 388 C562 398 584 424 590 456 C548 470 494 470 452 456 Z" fill="url(#ep-dress)"/>
      <path d="M470 452 C472 426 482 404 498 394 M520 392 C530 412 534 434 536 460 M556 452 C552 428 544 408 532 396" fill="none" stroke="#d9c49a" stroke-width="2"/>
      <path d="M452 456 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0" fill="#f7eedb" stroke="${INK}" stroke-width="1.8"/>

      <!-- fitted bodice, laced down the back -->
      <path d="M488 394 C484 372 485 344 492 326 C498 314 524 312 534 322 C541 340 542 372 536 394 Z" fill="url(#ep-bodice)"/>
      <path d="M511 324 L511 392" stroke="#c8ae7e" stroke-width="1.4"/>
      <path d="M506 332 L516 340 L506 348 L516 356 L506 364 L516 372 L506 380" fill="none" stroke="#9b7a4a" stroke-width="1.2"/>
      <!-- shadow on the side turned toward him -->
      <path d="M492 330 C488 350 488 372 490 390 L500 392 C496 372 496 350 500 328 Z" fill="#b8996a" stroke="none" opacity="0.55"/>
      <!-- pale-blue sash tied in a bow at the back of her waist -->
      <path d="M487 384 C504 391 522 391 538 384 L539 395 C522 402 504 402 486 395 Z" fill="#9cc0e2"/>
      <path d="M498 389 C490 380 480 382 482 390 C484 398 494 397 498 392 Z" fill="#b4d1ec"/>
      <path d="M506 389 C514 380 524 382 522 390 C520 398 510 397 506 392 Z" fill="#b4d1ec"/>
      <circle cx="502" cy="391" r="3.2" fill="#9cc0e2"/>
      <path d="M500 394 C498 406 494 416 490 424 L496 426 C500 416 502 406 502 396 Z" fill="#9cc0e2"/>
      <path d="M504 394 C508 406 512 414 518 422 L512 426 C506 416 504 406 503 396 Z" fill="#b4d1ec"/>

      <!-- puffed sleeves with gathers -->
      <path d="M488 320 C474 322 470 344 484 354 C496 356 502 338 498 322 Z" fill="url(#ep-bodice)"/>
      <path d="M480 330 q4 8 2 18 M488 324 q4 10 2 26" fill="none" stroke="#d9c49a" stroke-width="1.3"/>
      <path d="M534 322 C548 322 554 344 540 354 C528 356 522 338 526 324 Z" fill="url(#ep-bodice)"/>
      <path d="M544 330 q-4 8 -2 18 M536 326 q-4 10 -2 24" fill="none" stroke="#d9c49a" stroke-width="1.3"/>
      <!-- her right forearm resting on her skirt -->
      <path d="M542 352 C552 370 556 386 552 400 L544 400 C546 386 542 372 534 358 Z" fill="#eed7b8"/>

      <!-- neck and head resting on his shoulder -->
      <path d="M496 306 C498 296 508 296 512 306 L510 322 L498 322 Z" fill="#eed7b8"/>
      <g transform="rotate(-24 488 290)">
        <ellipse cx="488" cy="288" rx="17" ry="19" fill="#dcae46"/>
        <path d="M474 282 C480 272 494 270 502 280 M478 292 C486 286 496 288 502 296" fill="none" stroke="#c99a35" stroke-width="1.4"/>
        <!-- cream ribbon -->
        <path d="M486 300 l-9 6 l3 -9 Z M490 300 l9 6 l-3 -9 Z" fill="#fbf2dc" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="488" cy="300" r="2.6" fill="#fbf2dc" stroke="${INK}" stroke-width="1.2"/>
      </g>

      <!-- long blonde hair falling down her back and lifting in the wind -->
      <g class="epilogue-hair">
        <path d="M498 286 C512 278 530 280 546 288 C562 296 578 292 594 286 C606 282 618 284 628 292 C616 292 608 298 612 306 C622 304 634 306 642 314 C628 314 616 320 604 322 C594 324 586 330 576 336 C562 344 546 350 532 350 C516 350 506 340 502 326 C498 312 496 298 498 286 Z" fill="url(#ep-hair)"/>
        <path d="M506 296 C522 292 538 296 552 302 C566 308 584 304 600 296" fill="none" stroke="#fbe7a6" stroke-width="2" stroke-linecap="round"/>
        <path d="M510 314 C526 316 544 318 562 314 C578 310 594 312 610 316" fill="none" stroke="#b07c26" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M514 332 C528 336 544 334 560 328" fill="none" stroke="#fbe7a6" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M528 344 C540 344 552 340 566 334" fill="none" stroke="#b07c26" stroke-width="1.3" stroke-linecap="round"/>
      </g>
      <g class="epilogue-hair epilogue-hair--wisp">
        <path d="M600 294 C612 288 626 288 638 280" fill="none" stroke="#e4b448" stroke-width="2" stroke-linecap="round"/>
        <path d="M606 318 C620 320 634 318 648 310" fill="none" stroke="#d6a43c" stroke-width="1.8" stroke-linecap="round"/>
      </g>
    </g>`;
  }

  function raskolnikov() {
    return `
    <g class="epilogue-raskolnikov">
      <!-- loose dark trousers, seated -->
      <path d="M330 452 C326 424 344 406 374 402 L454 402 C472 408 480 428 476 452 C440 464 366 464 330 452 Z" fill="url(#ep-trousers)"/>
      <path d="M362 412 C366 430 362 446 356 456 M444 410 C448 428 452 444 458 456" fill="none" stroke="#2a3040" stroke-width="2"/>
      <!-- boot -->
      <path d="M314 456 C308 442 318 432 334 434 L348 440 L348 458 C334 462 320 462 314 456 Z" fill="#3a2a1c"/>
      <path d="M322 442 C330 440 338 442 344 446" fill="none" stroke="#5a4430" stroke-width="1.4"/>

      <!-- white kosovorotka, billowing slightly, leaning toward Sonya -->
      <path d="M350 410 C342 378 344 342 356 318 C368 296 392 286 414 286 C440 287 462 298 470 320 C478 344 476 380 468 410 Z" fill="url(#ep-shirt)"/>
      <path d="M380 296 C382 330 378 372 382 404 M440 298 C446 330 448 370 446 404 M410 300 C410 340 412 372 410 406" fill="none" stroke="#e3d8c2" stroke-width="2"/>
      <path d="M362 326 C372 318 390 314 410 314 C432 314 452 318 462 326" fill="none" stroke="#e3d8c2" stroke-width="1.6"/>

      <!-- red sash with tassels -->
      <path d="M348 398 C384 408 432 408 470 398 L472 410 C432 422 384 422 346 410 Z" fill="#b3302a"/>
      <path d="M352 404 C386 413 430 413 468 404" fill="none" stroke="#e8b34a" stroke-width="1.2" stroke-dasharray="3 4"/>
      <path d="M356 410 C350 420 350 432 352 440 M362 412 C358 422 360 434 362 442" fill="none" stroke="#b3302a" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M347 438 l5 10 l5 -10 Z M357 440 l5 10 l5 -10 Z" fill="#b3302a" stroke="${INK}" stroke-width="1.2"/>

      <!-- embroidered hem showing below the sash -->
      <path d="M346 410 C384 422 432 422 472 410 L474 424 C432 436 384 436 344 424 Z" fill="#f8f3e6"/>
      ${crossStitchRow(352, 466, 418, "#b3302a")}

      <!-- left arm hanging at his side, embroidered cuff -->
      <path d="M356 322 C340 344 332 376 336 404 C340 412 352 412 356 404 C356 380 362 356 374 336 Z" fill="url(#ep-shirt)"/>
      <path d="M336 396 C342 402 350 402 356 398" fill="none" stroke="#b3302a" stroke-width="3"/>
    </g>`;
  }

  // Drawn after Sonya so his arm wraps around her back.
  function raskolnikovUpper() {
    return `
    <g class="epilogue-raskolnikov-upper">
      <!-- right arm around Sonya's waist -->
      <path d="M458 316 C480 328 500 348 522 380 C528 390 520 400 510 396 C494 372 476 352 450 338 Z" fill="url(#ep-shirt)"/>
      <path d="M512 382 C518 376 528 378 530 386 C532 394 524 400 516 398 Z" fill="#e7c9a4"/>
      <path d="M506 384 C512 390 518 394 520 398" fill="none" stroke="#b3302a" stroke-width="2.6"/>

      <!-- embroidered stand collar -->
      <path d="M390 292 C404 300 420 300 434 292 L434 300 C420 308 404 308 390 300 Z" fill="#b3302a"/>
      ${crossStitchRow(395, 431, 297, "#f1d28a")}

      <!-- neck -->
      <path d="M402 272 C402 266 422 266 422 272 L424 294 L400 294 Z" fill="#d9b48e"/>
      <path d="M404 286 C410 289 416 289 422 286" fill="none" stroke="#b98f68" stroke-width="1.4"/>

      <!-- round head tilted toward her, tousled dark hair, ears showing -->
      <g transform="rotate(8 412 252)">
        <ellipse cx="390" cy="256" rx="4.2" ry="6.5" fill="#e2c19c"/>
        <ellipse cx="434" cy="256" rx="4.2" ry="6.5" fill="#e2c19c"/>
        <path d="M391 252 C389 232 400 222 412 222 C424 222 435 232 433 252 C433 262 429 270 424 274 C420 270 418 276 412 276 C406 276 404 270 400 274 C395 270 391 262 391 252 Z" fill="url(#ep-hair-dark)"/>
        <path d="M396 238 C402 230 414 228 424 234 M398 250 C406 244 418 244 428 250 M402 262 C408 258 416 258 422 262" fill="none" stroke="#24150c" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M410 222 C412 216 420 215 424 220 M402 225 C402 219 408 217 411 220" fill="none" stroke="#3a2416" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>`;
  }

  // Thin golden highlights along the edges facing the sun (backlighting).
  function rimLights() {
    return `
    <g fill="none" stroke="#ffe9a8" stroke-width="2.6" stroke-linecap="round" opacity="0.95">
      <path d="M392 218 C402 212 422 210 434 222"/>
      <path d="M360 314 C372 296 392 288 412 288"/>
      <path d="M440 290 C456 296 466 306 470 320"/>
      <path d="M476 274 C484 266 498 266 504 274"/>
      <path d="M494 316 C502 312 520 312 530 318"/>
      <path d="M500 388 C520 386 540 390 556 398"/>
      <path d="M548 290 C566 296 584 292 600 286" stroke-width="2"/>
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
  <!-- little church and log huts on the far bank -->
  <g stroke="${INK}" stroke-width="1.4" stroke-linejoin="round">
    <rect x="150" y="320" width="16" height="16" fill="#8d7a92"/>
    <rect x="154" y="306" width="8" height="14" fill="#8d7a92"/>
    <path d="M152 307 Q158 292 164 307 Z" fill="#5f8a74"/>
    <path d="M158 293 v-6 M156 290 h4" stroke-width="1.2"/>
    <path d="M110 338 h20 v-10 l-10 -8 l-10 8 Z" fill="#7d6a7a"/>
    <path d="M178 338 h16 v-8 l-8 -7 l-8 7 Z" fill="#7d6a7a"/>
    <path d="M760 336 h18 v-9 l-9 -7 l-9 7 Z" fill="#7d6a7a"/>
  </g>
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
  <!-- a lone birch on the right -->
  <g stroke="${INK}" stroke-width="1.6">
    <path d="M800 378 C798 350 802 330 806 312" fill="none" stroke="#f3eee4" stroke-width="5"/>
    <path d="M800 378 C798 350 802 330 806 312" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 9"/>
    <ellipse cx="808" cy="300" rx="26" ry="22" fill="#7fae5c"/>
    <ellipse cx="792" cy="312" rx="16" ry="13" fill="#6c9c4c"/>
    <ellipse cx="824" cy="312" rx="14" ry="12" fill="#8cbc64"/>
  </g>

  <!-- the hill they sit on, with a warm lit crest -->
  <path d="M0 560 L0 464 C140 432 300 418 450 418 C600 418 740 428 900 462 L900 560 Z" fill="url(#ep-hill)" stroke="${INK}" stroke-width="2.6"/>
  <path d="M60 456 C200 428 330 420 450 420 C580 420 700 428 840 452" fill="none" stroke="#ffe7a3" stroke-width="5" opacity="0.65"/>

  <!-- warm light washing over the landscape -->
  <rect width="900" height="560" fill="url(#ep-sun-glow)" opacity="0.18" style="mix-blend-mode:screen"/>

  <!-- grass behind them -->
  ${buildGrass(random, { count: 110, minHeight: 16, maxHeight: 40, yJitter: 26, yOffset: -6, width: 2.2, fills: ["#5f9f45", "#79b856", "#97ca66", "#b6d978"] })}

  <!-- the two of them, haloed by the low sun -->
  <g filter="url(#ep-halo)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    ${raskolnikov()}
    ${sonya()}
    ${raskolnikovUpper()}
  </g>
  ${rimLights()}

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
