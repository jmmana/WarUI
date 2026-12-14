const svg = (d: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

/** Inline icons for WarChat (SVG markup accepted by war-icon-button; no network, no icon font). */
export const chatIcons = {
  send: svg('M12 19V5M5 12l7-7 7 7'),
  stop: svg('M7 7h10v10H7z'),
  copy: svg('M9 9h11v11H9zM5 15V5h10'),
  check: svg('M5 12l5 5L20 7'),
  regenerate: svg('M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7'),
  down: svg('M12 5v14M5 12l7 7 7-7'),
};
