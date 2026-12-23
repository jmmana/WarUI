/** Chip extras (summary text, overflow, clear, tag menu, drag and touch), loaded when a property asks for one. */
import { html } from 'lit';
import type { MultiSelectHost } from '../multi-select-host.js';
import type { labelOf } from '../multi-select-accessibility.js';
import { renderSummary, renderOverflowButton, renderClearButton, renderTagMenu } from '../multi-select-chip-controls.js';

export * from '../multi-select-chip-gestures.js';

/** What the core hands over per part: importing it here would split the core. */
export interface ChipParts {
  values: readonly unknown[];
  getLabel: typeof labelOf;
  hidden: number;
  locked: boolean;
  overflowLabel: string;
}

/** Renders the summary, the buttons after the chips, or the tag menu. */
export function render(host: MultiSelectHost, part: 'summary' | 'controls' | 'menu', parts: ChipParts) {
  if (part === 'menu') return renderTagMenu(host);
  if (part === 'summary') return renderSummary(host, parts.values, parts.getLabel);
  return html`${renderOverflowButton(host, parts.hidden, parts.values.length, parts.overflowLabel)}
  ${renderClearButton(host, parts.values, parts.locked)}`;
}
