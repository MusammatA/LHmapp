(function attachEvidenceIcons(globalScope) {
  // Small inked cartoon icons for the evidence items collected at each point
  // (see EVIDENCE_BY_ID in js/data.js). Drawn on a 32 x 32 grid.
  const INK = "#2a1c12";

  const ICONS = {
    hat: `<path d="M6 22 Q16 26 26 22 L24 20 Q16 22 8 20 Z" fill="#4a3a2c"/><path d="M10 20 L11 8 Q16 6 21 8 L22 20 Z" fill="#5c4a38"/><path d="M10.6 17 Q16 18.5 21.4 17" stroke="#8a2d22" stroke-width="2"/><path d="M13 10 l1 3" stroke="#3a2c20" stroke-width="1"/>`,
    glass: `<path d="M10 7 H22 L20 26 H12 Z" fill="#e9f3f6"/><path d="M11 14 H21 L20 26 H12 Z" fill="#c98a3a"/><path d="M13 9 v4" stroke="#ffffff" stroke-width="1.4"/>`,
    coins: `<ellipse cx="12" cy="22" rx="6" ry="3" fill="#c7843a"/><ellipse cx="12" cy="19" rx="6" ry="3" fill="#d9964a"/><ellipse cx="20" cy="16" rx="6" ry="3" fill="#c7843a"/><ellipse cx="20" cy="13" rx="6" ry="3" fill="#e0a85c"/>`,
    letter: `<rect x="5" y="9" width="22" height="15" rx="1.5" fill="#f6efdc"/><path d="M5 10 L16 18 L27 10" fill="none"/><circle cx="16" cy="18" r="2.6" fill="#b3302a"/>`,
    copecks: `<circle cx="12" cy="16" r="7" fill="#c9ccd1"/><circle cx="20" cy="18" r="7" fill="#dfe2e6"/><text x="20" y="21" font-size="7" text-anchor="middle" fill="${INK}" stroke="none" font-family="Georgia, serif">20</text>`,
    horseshoe: `<path d="M9 26 V14 a7 7 0 0 1 14 0 V26 h-4 V14 a3 3 0 0 0 -6 0 V26 Z" fill="#9aa0a6"/><g fill="${INK}" stroke="none"><circle cx="11" cy="22" r="0.9"/><circle cx="11" cy="17" r="0.9"/><circle cx="21" cy="22" r="0.9"/><circle cx="21" cy="17" r="0.9"/></g>`,
    clock: `<circle cx="16" cy="16" r="11" fill="#f6efdc"/><path d="M16 16 V9 M16 16 L11 19" stroke-width="2"/><g fill="${INK}" stroke="none"><circle cx="16" cy="7" r="0.9"/><circle cx="25" cy="16" r="0.9"/><circle cx="16" cy="25" r="0.9"/><circle cx="7" cy="16" r="0.9"/></g>`,
    axe: `<path d="M9 27 L21 9" stroke="#8a5a32" stroke-width="3.4"/><path d="M9 27 L21 9" stroke="${INK}" stroke-width="1" opacity="0.4"/><path d="M17 6 Q25 4 28 11 Q23 15 19 12 Z" fill="#b8bec5"/>`,
    summons: `<rect x="8" y="5" width="16" height="22" rx="1" fill="#f6efdc"/><path d="M11 10 h10 M11 14 h10 M11 18 h7" stroke-width="1.2"/><circle cx="20" cy="23" r="2.6" fill="#2f5bb8"/>`,
    purse: `<path d="M8 14 Q8 26 16 26 Q24 26 24 14 Z" fill="#8a3b2c"/><path d="M8 14 H24" stroke-width="2"/><path d="M12 14 Q12 8 16 8 Q20 8 20 14" fill="none"/><circle cx="16" cy="19" r="1.6" fill="#e0a85c"/>`,
    coin: `<circle cx="16" cy="13" r="6" fill="#dfe2e6"/><path d="M4 24 q3 -3 6 0 t6 0 t6 0 t6 0" fill="none" stroke="#4f9fd9" stroke-width="2"/><path d="M12 22 q4 -2 8 0" fill="none" stroke="#4f9fd9" stroke-width="1.4"/>`,
    shawl: `<path d="M5 9 L27 9 L16 26 Z" fill="#7a4a8a"/><path d="M5 9 L27 9" stroke-width="2"/><path d="M10 9 L16 18 L22 9" fill="none" stroke="#c9a0d6" stroke-width="1.2"/><path d="M14 27 v3 M18 27 v3" stroke="#4f9fd9" stroke-width="1.4"/>`,
    cross: `<path d="M13 4 H19 V11 H26 V17 H19 V28 H13 V17 H6 V11 H13 Z" fill="#a8743f"/><path d="M16 1 V4" stroke-width="1.2"/>`
  };

  function createEvidenceSvg(iconKey, label = "") {
    const body = ICONS[iconKey] || `<text x="16" y="21" font-size="14" text-anchor="middle" fill="${INK}" stroke="none">?</text>`;
    const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
    return `<svg class="evidence-icon" viewBox="0 0 32 32" ${aria}><g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  }

  globalScope.EvidenceIcons = Object.freeze({ createEvidenceSvg, ICONS });
})(window);
