/** The 24×24 outline icons of the viewer. */
import { html, svg, type TemplateResult } from 'lit';

const PATHS = {
  sidebar: 'M4 5h16v14H4zM10 5v14',
  previous: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  zoomIn: 'M12 5v14M5 12h14',
  zoomOut: 'M5 12h14',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  rotate: 'M19 12a7 7 0 11-2.2-5.1M19 3v5h-5',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  print: 'M7 9V4h10v5M7 18H4v-8h16v8h-3M7 15h10v5H7z',
  close: 'M6 6l12 12M18 6L6 18',
} as const;

export type PdfIcon = keyof typeof PATHS;

/** A decorative icon; `is-directional` ones mirror in right-to-left. */
export function renderIcon(name: PdfIcon): TemplateResult {
  const flips = name === 'previous' || name === 'next';
  return html`<svg
    class=${flips ? 'icon is-directional' : 'icon'}
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
  >
    ${svg`<path d=${PATHS[name]} />`}
  </svg>`;
}
