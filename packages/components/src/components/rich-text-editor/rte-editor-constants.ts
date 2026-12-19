import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './rte-commands.js';
import './rte-core.js';
import './rte-doc.js';
import './rte-serialize.js';
import { type RichTextSchema } from './rte-schema.js';
import './rte-state.js';
import './rte-marks.js';
import './rte-styles.js';
import './rte-view.js';
import type { WarRichTextEditorNode } from './rte-public.js';
import '../../base/features.js';

export type Meta = Record<string, unknown>;
/** Keymap entries that toggle the mark of the same name. */
export const MARK_COMMANDS = new Set([
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'subscript',
  'superscript',
]);



/** Executes textFromHtml. */
export function textFromHtml(html: string): string {
  const d = new DOMParser().parseFromString(
    `<body>${html}</body>`,
    'text/html',
  );
  return d.body.textContent ?? '';
}
/** Executes hoistInline. */
export function hoistInline(
  nodes: WarRichTextEditorNode[],
  schema: RichTextSchema,
): WarRichTextEditorNode[] {
  return nodes.map((n) =>
    schema.nodes[n.type]?.isInline
      ? { type: schema.defaultBlock, content: [n] }
      : n,
  );
}
