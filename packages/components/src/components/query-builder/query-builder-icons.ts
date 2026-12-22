import { html, svg } from 'lit';

const PATHS = {
  duplicate: 'M9 9h11v11H9zM5 15H4V4h11v1',
  remove: 'M6 6l12 12M18 6L6 18',
  disable: 'M12 3v8M7 6a8 8 0 1 0 10 0',
  handle: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
} as const;

/** A small decorative line icon. */
export const renderIcon = (name: keyof typeof PATHS) =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    ${svg`<path d=${PATHS[name]} />`}
  </svg>`;
