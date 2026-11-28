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

  // Both figures are drawn as single continuous silhouettes (so shoulders,
  // arms and bodies read as one connected shape), with folds, lacing and
  // embroidery added inside as fine lines. Drawing order matters: her body,
  // then his body (his arm wraps around her back), then her head resting on
  // his shoulder, then his head.

  function raskolnikovLower() {
    return `
      <!-- neck (shows between collar and hair) -->
      <path d="M401 262 C401 254 425 254 425 262 L427 300 L399 300 Z" fill="#d9b48e"/>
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
      <path d="M382 306 C384 338 380 380 384 430 M440 306 C446 340 448 380 446 430 M412 304 C412 344 414 380 412 432" fill="none" stroke="#d8ccb4" stroke-width="1.4"/>
      <path d="M478 332 C486 344 496 354 506 360" fill="none" stroke="#d8ccb4" stroke-width="1.3"/>
      <path d="M486 350 C490 356 494 360 500 364" fill="none" stroke="#c9bda4" stroke-width="1.2"/>
      <!-- red sash with tassels, and the embroidered hem below it -->
      <path d="M356 404 C388 412 432 412 470 404 L470 414 C432 422 388 422 356 414 Z" fill="#b3302a" stroke-width="1.4"/>
      <path d="M358 409 C390 416 430 416 468 409" fill="none" stroke="#e8b34a" stroke-width="1.1" stroke-dasharray="3 4"/>
      <path d="M364 414 C360 424 360 434 362 442 M370 415 C368 425 369 436 371 444" fill="none" stroke="#b3302a" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M357 440 l5 10 l5 -10 Z M366 442 l5 10 l5 -10 Z" fill="#b3302a" stroke-width="1.1"/>
      ${crossStitchRow(362, 464, 426, "#b3302a")}
      <!-- embroidered cuff on the hanging arm, and his hand at her waist -->
      <path d="M337 424 C343 430 351 430 356 426" fill="none" stroke="#b3302a" stroke-width="2.6"/>
      <path d="M536 362 C536 368 538 372 540 374" fill="none" stroke="#b3302a" stroke-width="2.4"/>
      <path d="M540 361 C548 358 556 362 555 369 C554 375 546 376 542 373 Z" fill="#e2c19c" stroke-width="1.3"/>
      <path d="M547 362 C550 365 551 368 550 372" fill="none" stroke="#b98f68" stroke-width="1"/>
      <!-- embroidered stand collar -->
      <path d="M396 297 C405 303 421 303 430 297 L431 305 C421 311 405 311 395 305 Z" fill="#b3302a" stroke-width="1.4"/>
      ${crossStitchRow(400, 427, 302, "#f1d28a")}`;
  }

  function sonyaHead() {
    return `
      <!-- head resting against his shoulder, ribbon in her hair -->
      <g transform="rotate(-22 488 296)">
        <ellipse cx="488" cy="294" rx="16" ry="18" fill="#dcae46"/>
        <path d="M476 288 C482 280 494 278 501 286 M478 298 C486 293 496 294 501 300" fill="none" stroke="#b78a2e" stroke-width="1.3"/>
        <path d="M486 306 l-8 6 l3 -9 Z M490 306 l8 6 l-3 -9 Z" fill="#fbf2dc" stroke-width="1.1"/>
        <circle cx="488" cy="306" r="2.4" fill="#fbf2dc" stroke-width="1.1"/>
      </g>
      <!-- long hair falling down her back, then lifting in the wind -->
      <g class="epilogue-hair">
        <path d="M496 300 C506 296 518 298 528 304 C542 310 556 308 572 300 C586 294 600 294 612 300 C602 302 596 308 600 314 C612 312 624 316 632 324 C618 324 606 330 594 332 C582 334 572 342 560 348 C548 354 534 360 522 362 C512 362 506 354 504 342 C502 328 498 314 496 300 Z" fill="url(#ep-hair)"/>
        <path d="M504 308 C516 306 530 310 544 316 C558 320 574 316 590 308" fill="none" stroke="#fbe7a6" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M508 324 C522 328 538 330 554 326 C570 322 586 322 602 326" fill="none" stroke="#b07c26" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M512 342 C524 346 538 344 552 338" fill="none" stroke="#fbe7a6" stroke-width="1.5" stroke-linecap="round"/>
      </g>
      <g class="epilogue-hair epilogue-hair--wisp">
        <path d="M594 304 C606 298 618 298 630 290" fill="none" stroke="#e4b448" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M600 330 C614 332 626 330 640 322" fill="none" stroke="#d6a43c" stroke-width="1.6" stroke-linecap="round"/>
      </g>`;
  }

  function raskolnikovHead() {
    return `
      <!-- round head tilted toward her, tousled dark hair, ears showing -->
      <g transform="translate(1 10) rotate(8 413 250)">
        <ellipse cx="391" cy="256" rx="4.2" ry="6.5" fill="#e2c19c"/>
        <ellipse cx="435" cy="256" rx="4.2" ry="6.5" fill="#e2c19c"/>
        <path d="M391 252 C389 231 400 221 413 221 C426 221 437 231 435 252 C435 263 431 271 425 275 C421 271 419 277 413 277 C407 277 405 271 401 275 C395 271 391 263 391 252 Z" fill="url(#ep-hair-dark)"/>
        <path d="M397 237 C403 229 415 227 425 233 M399 250 C407 244 419 244 429 250 M403 263 C409 259 417 259 423 263" fill="none" stroke="#24150c" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M410 221 C412 215 420 214 424 219 M402 224 C402 218 408 216 411 219" fill="none" stroke="#3a2416" stroke-width="2.2" stroke-linecap="round"/>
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
  <g filter="url(#ep-halo)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    ${raskolnikovLower()}
    ${sonyaBody()}
    ${raskolnikovBody()}
    ${sonyaHead()}
    ${raskolnikovHead()}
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
