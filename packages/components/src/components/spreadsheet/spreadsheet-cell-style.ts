/** The inline styles of a formatted cell. */
import type { StyleInfo } from 'lit/directives/style-map.js';
import { getReadableColor } from '@warlockcode/warui-core/spreadsheet/colors';
import type { WarCellStyle } from '@warlockcode/warui-core/spreadsheet/model';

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
