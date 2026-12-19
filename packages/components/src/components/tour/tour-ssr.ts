import { type WarTourStep } from './tour-step-types.js';

/** Server markup of the first step; needs no browser APIs. */
export function renderWarTourSsr(
  steps: readonly WarTourStep[],
  label = 'Tour',
): string {
  const escape = (value: string) =>
    value.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
  const first = steps[0];
  return `<war-tour label="${escape(label)}" mode="inline"><template shadowrootmode="open"><div role="group" aria-label="${escape(label)}"><h2>${escape(first?.title ?? '')}</h2><p>${escape(first?.text ?? '')}</p></div></template></war-tour>`;
}

/** Turns flat rows (`element, heading, body`) into steps. */
export function warTourRowsAdapter(
  rows: readonly { element?: string; heading: string; body?: string }[],
): WarTourStep[] {
  return rows.map((row, index) => ({
    id: `row-${index + 1}`,
    target: row.element ?? null,
    title: row.heading,
    text: row.body ?? '',
  }));
}
