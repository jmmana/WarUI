/** The inline styles of a formatted cell. */
import type { StyleInfo } from 'lit/directives/style-map.js';
import type { WarCellStyle } from '@warlockcode/warui-core/spreadsheet/model';

/** Black or white, whichever reads on a `#rrggbb` fill. */
function getReadableColor(fill: string): string | undefined {
  const m = /^#([0-9a-f]{6})$/i.exec(fill);
  if (!m) return undefined;
  const n = Number.parseInt(m[1]!, 16);
  const light =
    0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return light > 140 ? '#111111' : '#ffffff';
}

/** Returns the inline styles of the format of a cell. */
export function getCellStyle(s: WarCellStyle): StyleInfo {
  const line = '1px solid var(--war-spreadsheet-border-color-strong)';
  const sides = s.border ?? '';
  return {
    ...(s.bold && { 'font-weight': '700' }),
    ...(s.italic && { 'font-style': 'italic' }),
    ...(s.color && { color: s.color }),
    ...(s.background && {
      'background-color': s.background,
      // A light or dark fill keeps readable text in both themes.
      ...(!s.color && { color: getReadableColor(s.background) }),
    }),
    ...(s.align && {
      'justify-content': {
        left: 'flex-start',
        center: 'center',
        right: 'flex-end',
      }[s.align],
      'text-align': s.align,
    }),
    ...(s.wrap && { 'white-space': 'pre-wrap', 'overflow-wrap': 'anywhere' }),
    ...(sides.includes('t') && { 'border-block-start': line }),
    ...(sides.includes('b') && { 'border-block-end': line }),
    ...(sides.includes('l') && { 'border-left': line }),
    ...(sides.includes('r') && { 'border-right': line }),
  };
}
