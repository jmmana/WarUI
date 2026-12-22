import { html, svg } from 'lit';
import { isFolder } from './file-manager-source.js';
import type { WarFileItem } from './file-manager-types.js';

const PATHS = {
  folder: 'M3 6h6l2 2h10v11H3z',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01',
  video: 'M4 5h16v14H4zM10 9l5 3-5 3z',
  audio:
    'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zm10-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  up: 'M12 19V5M6 11l6-6 6 6',
  refresh: 'M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5',
  'create-folder': 'M3 6h6l2 2h10v11H3zM12 11v5M9.5 13.5h5',
  upload: 'M12 16V4M7 9l5-5 5 5M4 17v3h16v-3',
  download: 'M12 4v12M7 11l5 5 5-5M4 17v3h16v-3',
  open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  rename: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  move: 'M3 6h6l2 2h10v11H3zM8 13.5h8M13 11l3 2.5-3 2.5',
  copy: 'M8 8h12v12H8zM16 4H4v12',
  delete: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  cut: 'M7 4l9 13M17 4L8 17M6 21a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zm12 0a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  'copy-items': 'M8 8h12v12H8zM16 4H4v12',
  paste: 'M8 5H5v16h14V5h-3M8 3h8v4H8z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  more: 'M12 5h.01M12 12h.01M12 19h.01',
  close: 'M6 6l12 12M18 6L6 18',
  chevron: 'M9 5l7 7-7 7',
  folders: 'M4 4h5v4H4zM6.5 8v11h5M6.5 12h5M11.5 10h8v4h-8zM11.5 17h8v4h-8z',
  details: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
} as const;

export type FileIconName = keyof typeof PATHS;

/** An icon drawn as an inline SVG. */
export const renderIcon = (name: FileIconName) =>
  html`<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true">
    ${svg`<path d=${PATHS[name]} />`}
  </svg>`;

/** The icon that stands for an item. */
export function getItemIcon(item: WarFileItem): FileIconName {
  if (isFolder(item)) return 'folder';
  const kind = item.type?.split('/')[0];
  return kind === 'image' || kind === 'video' || kind === 'audio'
    ? kind
    : 'file';
}
