/** Direction, isolation and highlight of the text of a row. */
import { html, nothing, type TemplateResult } from 'lit';
import type { PropertyRow } from './property-rows.js';
import type { GridContext } from './features/grid.js';

/** `textDirection` of the descriptor, else what the editor does on its own. */
export function getDirection(row: PropertyRow, fallback: string): string {
  const own = row.descriptor.textDirection;
  return own && own !== 'inherit' ? own : fallback;
}

const CONTROLS = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/** The invisible direction controls of a value, written out. */
export function renderControls(
  { host }: GridContext,
  row: PropertyRow,
): unknown {
  const { value } = row;
  if (!host.revealBidiControls || typeof value !== 'string') return nothing;
  if (!value.match(CONTROLS)) return nothing;
  const marked = value.replace(
    CONTROLS,
    (one) => `⟨U+${one.codePointAt(0)!.toString(16).toUpperCase()}⟩`,
  );
  return html`<span class="controls" dir="ltr" aria-hidden="true"
    >${marked}</span
  >`;
}

/** The parts of `label` that match `term`, on the original characters. */
export function computeMatch(
  label: string,
  term: string,
  fold: (text: string) => string,
): readonly [number, number] | undefined {
  const wanted = fold(term);
  if (!wanted) return undefined;
  let folded = '';
  const places: number[] = [];
  let index = 0;
  for (const char of label) {
    const made = fold(char);
    folded += made;
    for (let i = 0; i < made.length; i++) places.push(index);
    index += char.length;
  }
  const found = folded.indexOf(wanted);
  if (found < 0) return undefined;
  let end = places[found + wanted.length - 1]!;
  end += String.fromCodePoint(label.codePointAt(end)!).length;
  // Combining marks after the last letter belong to it.
  while (/^\p{M}/u.test(label.slice(end))) end++;
  return [places[found]!, end];
}

/** The label with the part that matches the search marked. */
export function renderHighlight(
  label: string,
  range: readonly [number, number] | undefined,
): unknown {
  if (!range) return label;
  const [from, to] = range;
  const marked: TemplateResult = html`<mark>${label.slice(from, to)}</mark>`;
  return html`${label.slice(0, from)}${marked}${label.slice(to)}`;
}
