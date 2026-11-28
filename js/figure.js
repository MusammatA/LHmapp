(function attachMysteriousFigure(globalScope) {
  // A small cartoon "mysterious stranger": black trench coat, a top hat pulled
  // so low it almost hides the face, and a cigarette. The SVG is drawn on a
  // 60 x 100 grid; all motion (smoking, smoke, walking) is done in CSS so the
  // same drawing can be reused on the map and in story mode.
  //
  // Key points on the grid (used by the CSS animations):
  //   shoulder (pivot of the smoking arm) .... 40, 44
  //   mouth (exhaled smoke) .................. 30, 38
  //   hips (pivots of the legs) .............. 25.5, 80  and  34.5, 80

  function createFigureSvg({ className = "", label = "" } = {}) {
    const ariaAttributes = label
      ? `role="img" aria-label="${label}"`
      : 'aria-hidden="true" focusable="false"';

    return `
<svg class="mystery-figure ${className}" viewBox="0 0 60 100" ${ariaAttributes}>
  <ellipse class="mystery-figure__shadow" cx="30" cy="97" rx="15" ry="2.6"></ellipse>

  <g class="mystery-figure__body">
    <g class="mystery-figure__leg mystery-figure__leg--left">
      <rect x="23" y="78" width="5.5" height="16" rx="2" fill="#1c1c1f"></rect>
      <ellipse cx="25" cy="95" rx="4.6" ry="2.2" fill="#0b0b0c"></ellipse>
    </g>
    <g class="mystery-figure__leg mystery-figure__leg--right">
      <rect x="31.5" y="78" width="5.5" height="16" rx="2" fill="#1c1c1f"></rect>
      <ellipse cx="35" cy="95" rx="4.6" ry="2.2" fill="#0b0b0c"></ellipse>
    </g>

    <!-- Trench coat -->
    <path d="M19 42 Q30 37 41 42 L45 82 Q30 86 15 82 Z" fill="#111114"></path>
    <path d="M30 42 L30 82" stroke="#2c2c31" stroke-width="0.9"></path>
    <path d="M22 42 L30 54 L26 43 Z M38 42 L30 54 L34 43 Z" fill="#26262b"></path>
    <rect x="16.5" y="61" width="27" height="3.2" rx="1" fill="#2e2e33"></rect>
    <rect x="28.4" y="60.6" width="3.2" height="4" rx="0.6" fill="#7d6a45"></rect>
    <circle cx="27" cy="69" r="0.9" fill="#3a3a40"></circle>
    <circle cx="27" cy="75" r="0.9" fill="#3a3a40"></circle>
    <path class="mystery-figure__left-arm" d="M20 44 Q15 58 18 68" stroke="#111114" stroke-width="5.5" stroke-linecap="round" fill="none"></path>

    <!-- Head, mostly hidden under the hat brim -->
    <ellipse cx="30" cy="35" rx="7" ry="6.4" fill="#e6c9a6"></ellipse>
    <path d="M23 37.2 Q30 39.6 37 37.2 L37 30 L23 30 Z" fill="#1d1712" opacity="0.92"></path>
    <circle cx="27.4" cy="34.6" r="0.55" fill="#f3e3b0" opacity="0.8"></circle>
    <circle cx="32.6" cy="34.6" r="0.55" fill="#f3e3b0" opacity="0.8"></circle>
    <path class="mystery-figure__mouth" d="M28.6 39.2 Q30 39.8 31.4 39.2" stroke="#6b3d2c" stroke-width="0.7" fill="none" stroke-linecap="round"></path>
    <path d="M23.6 37 Q30 45 36.4 37 L37 41 Q30 47 23 41 Z" fill="#111114"></path>

    <!-- Top hat, pulled down low -->
    <g class="mystery-figure__hat">
      <rect x="20.5" y="7" width="19" height="22" rx="1.6" fill="#0d0d0f"></rect>
      <rect x="20.5" y="23.5" width="19" height="3.6" fill="#5a1414"></rect>
      <ellipse cx="30" cy="29.6" rx="14.5" ry="3.1" fill="#0d0d0f"></ellipse>
      <path d="M22 9 L22 23" stroke="#2a2a2f" stroke-width="1"></path>
    </g>

    <!-- Smoking arm (pivots at the shoulder) -->
    <g class="mystery-figure__arm">
      <path d="M40 44 L40.6 57" stroke="#111114" stroke-width="5.5" stroke-linecap="round"></path>
      <circle cx="40.6" cy="58.4" r="2.5" fill="#e6c9a6"></circle>
      <rect x="41.6" y="57.4" width="8" height="1.7" rx="0.5" fill="#f4efe6"></rect>
      <circle class="mystery-figure__ember" cx="50" cy="58.25" r="1.25" fill="#ff7a2a"></circle>
    </g>

    <!-- Smoke curling up from the cigarette tip (fades while he takes a drag) -->
    <g class="mystery-figure__wisps">
      <circle class="mystery-figure__wisp mystery-figure__wisp--1" cx="50.5" cy="55" r="1.6"></circle>
      <circle class="mystery-figure__wisp mystery-figure__wisp--2" cx="50.5" cy="55" r="1.9"></circle>
      <circle class="mystery-figure__wisp mystery-figure__wisp--3" cx="50.5" cy="55" r="1.4"></circle>
    </g>

    <!-- Smoke exhaled from under the brim -->
    <g class="mystery-figure__exhale">
      <circle class="mystery-figure__puff mystery-figure__puff--1" cx="30" cy="38" r="2.4"></circle>
      <circle class="mystery-figure__puff mystery-figure__puff--2" cx="30" cy="38" r="3"></circle>
      <circle class="mystery-figure__puff mystery-figure__puff--3" cx="30" cy="38" r="2"></circle>
    </g>
  </g>
</svg>`;
  }

  globalScope.MysteriousFigure = Object.freeze({
    createFigureSvg
  });
})(window);
