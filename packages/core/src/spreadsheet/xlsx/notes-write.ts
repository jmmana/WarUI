/** The comment parts of one worksheet. */
import {
  commentsXml,
  mime,
  notesDrawingXml,
  relationshipNamespace,
  type SheetRel,
} from '../../grid/xlsx-parts.js';
import { formatAddress, keyColumn, keyRow } from '../address.js';
import type { SheetState } from '../model.js';

export interface NoteParts {
  readonly rels: readonly SheetRel[];
  readonly parts: Record<string, string>;
  readonly overrides: readonly (readonly [string, string])[];
  /** The element the worksheet needs. */
  readonly xml: string;
}

export function noteParts(sheet: SheetState, index: number): NoteParts {
  const notes = [...sheet.cells]
    .filter(([, cell]) => cell.note)
    .map(([key, cell]) => ({
      row: keyRow(key),
      column: keyColumn(key),
      text: cell.note!,
    }));
  if (!notes.length) return { rels: [], parts: {}, overrides: [], xml: '' };
  const comments = `xl/comments${index + 1}.xml`;
  const drawing = `xl/drawings/vmlDrawing${index + 1}.vml`;
  return {
    rels: [
      {
        id: 'rIdNotes',
        type: `${relationshipNamespace}/comments`,
        target: `../comments${index + 1}.xml`,
      },
      {
        id: 'rIdShapes',
        type: `${relationshipNamespace}/vmlDrawing`,
        target: `../drawings/vmlDrawing${index + 1}.vml`,
      },
    ],
    parts: {
      [comments]: commentsXml(
        notes.map((n) => ({
          ref: formatAddress(n.row, n.column),
          text: n.text,
          author: '',
        })),
      ),
      [drawing]: notesDrawingXml(index, notes),
    },
    overrides: [[comments, `${mime}.comments+xml`]],
    xml: '<legacyDrawing r:id="rIdShapes"/>',
  };
}
