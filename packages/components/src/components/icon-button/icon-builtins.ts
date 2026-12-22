/** Wrap. @exception default-path */
const wrap = (body: string, fill = 'none'): string =>
  `<svg viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const HEART =
  'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z';
const STAR =
  '<polygon points="12 3.5 14.6 9 20.5 9.7 16.1 13.8 17.3 19.7 12 16.8 6.7 19.7 7.9 13.8 3.5 9.7 9.4 9"/>';

/** Built-in icon set (name to SVG markup). Markup is sanitised when rendered. */
export const BUILTIN_ICONS: Readonly<Record<string, string>> = {
  close: wrap('<path d="M6 6l12 12M18 6L6 18"/>'),
  plus: wrap('<path d="M12 5v14M5 12h14"/>'),
  minus: wrap('<path d="M5 12h14"/>'),
  check: wrap('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  menu: wrap('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  search: wrap('<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>'),
  heart: wrap(`<path d="${HEART}"/>`),
  'heart-filled': wrap(`<path d="${HEART}"/>`, 'currentColor'),
  star: wrap(STAR),
  'star-filled': wrap(STAR, 'currentColor'),
  'arrow-left': wrap('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  'arrow-right': wrap('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  'chevron-left': wrap('<path d="M15 6l-6 6 6 6"/>'),
  'chevron-right': wrap('<path d="M9 6l6 6-6 6"/>'),
};

/** Shown when an icon is unknown, invalid or fails to load. */
export const MISSING_ICON = wrap(
  '<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 3"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
);
