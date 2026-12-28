/**
 * DateTimePicker range comparison toggle, comparison mode/input/legend/summary,
 * multiple named ranges list, and combined apply/cancel actions.
 * Roadmap IDs: DATE-A09-F01, DATE-A09-F02, DATE-A09-F03, DATE-A09-F04.
 */
import { html, nothing } from 'lit';
import type { WarDateTimePickerCompareMode } from '../range-compare.js';
import type { WarDateTimePicker } from '../war-date-time-picker.js';

interface CompareHost {
  getUi(key: string, fallback: string, values?: Record<string, string | number>): string;
  getComparisonRange(): { start: string; end: string } | undefined;
  getComparisonSummary(): string | undefined;
  formatDay(day: string): string;
  emitCombined(reason: string): void;
  handleCommitCompareText(text: string): void;
  moveRange(from: number, to: number): void;
  removeRange(index: number): void;
  applyCombined(): void;
  cancelCombined(): void;
  readonly comparisonRange: { start: string; end: string } | undefined;
}

const internal = (host: WarDateTimePicker) => host as unknown as CompareHost;

const COMPARE_MODES: WarDateTimePickerCompareMode[] = [
  'previous-period',
  'previous-year',
  'weekday-aligned',
  'week-aligned-year',
  'custom',
];

/** Renders the comparison text shown in the comparison slot. */
function renderComparisonText(host: WarDateTimePicker) {
  const c = internal(host).comparisonRange;
  if (!c || host.comparisonInputLayout === 'hidden') return nothing;
  return html`<div
    part="comparison-text"
    data-layout=${host.comparisonInputLayout ?? 'inline'}
  >
    <span part="comparison-label"
      >${host.comparisonLabel ?? 'Compared with'}</span
    >
    ${c.start}${host.comparisonSeparator ?? ' – '}${c.end}
  </div>`;
}

/** Renders the compare mode select, custom input, legend and summary. */
function renderCompareControls(host: WarDateTimePicker) {
  const self = internal(host);
  const c = self.getComparisonRange();
  const mode = host.compareMode ?? 'previous-period';
  return html`<select
        part="compare-mode"
        aria-label=${self.getUi('comparisonMode', 'Comparison mode')}
        @change=${(e: Event) => {
          host.compareMode = (e.target as HTMLSelectElement)
            .value as WarDateTimePickerCompareMode;
          self.emitCombined('mode');
        }}
      >
        ${COMPARE_MODES.map(
          (m) =>
            html`<option value=${m} ?selected=${m === mode}>
              ${m}
            </option>`,
        )}
      </select>
      ${
        mode === 'custom'
          ? html`<input
              part="compare-input"
              aria-label=${self.getUi('comparisonRange', 'Comparison range')}
              .value=${host.compareValue ? `${self.formatDay(host.compareValue.start)}${host.rangeSeparator ?? ' – '}${self.formatDay(host.compareValue.end)}` : ''}
              @change=${(e: Event) => {
                self.handleCommitCompareText(
                  (e.target as HTMLInputElement).value,
                );
              }}
            />`
          : nothing
      }
      <span part="compare-legend">
        <i part="legend-primary"></i> ${self.getUi('comparisonSelected', 'Selected')}
        <i part="legend-comparison"></i>
        ${c ? `${self.formatDay(c.start)} – ${self.formatDay(c.end)}` : self.getUi('comparison', 'Comparison')}
      </span>
      <span part="compare-summary"
        >${self.getComparisonSummary() ?? ''}</span
      >`;
}

/** Renders the compare toggle with its mode, input, legend and summary. */
function renderCompareToggle(host: WarDateTimePicker) {
  const self = internal(host);
  return html`<div part="compare">
    <label
      ><input
        type="checkbox"
        part="compare-toggle"
        .checked=${!!host.compareEnabled}
        @change=${(e: Event) => {
          host.compareEnabled = (e.target as HTMLInputElement).checked;
          self.emitCombined('toggle');
        }}
      />
      ${self.getUi('compare', 'Compare')}</label
    >
    ${host.compareEnabled ? renderCompareControls(host) : nothing}
  </div>`;
}

/** Renders the named ranges list. */
function renderRangeList(host: WarDateTimePicker) {
  const self = internal(host);
  return html`<ul part="range-list" aria-label=${self.getUi('ranges', 'Ranges')}>
    ${(host.ranges ?? []).map(
      (r, i) =>
        html`<li part="range-item" data-index=${i}>
          <span
            >${r.label ?? `${self.formatDay(r.start)} – ${self.formatDay(r.end)}`}</span
          >
          <button
            type="button"
            part="range-up"
            aria-label=${self.getUi('moveUp', 'Move up')}
            ?disabled=${i === 0}
            @click=${() => self.moveRange(i, i - 1)}
          >
            ↑
          </button>
          <button
            type="button"
            part="range-remove"
            aria-label=${self.getUi('removeRange', `Remove range ${i + 1}`, { n: i + 1 })}
            @click=${() => self.removeRange(i)}
          >
            ×
          </button>
        </li>`,
    )}
  </ul>`;
}

/** Renders the comparison range inputs and summary. */
export function render(host: WarDateTimePicker, slot?: string) {
  const self = internal(host);
  if (slot === 'comparison') return renderComparisonText(host);
  if (host.selection !== 'range') return nothing;
  return html`${
    host.showCompareToggle || host.compareEnabled
      ? renderCompareToggle(host)
      : nothing
  }${
    host.multipleRanges || host.ranges?.length
      ? renderRangeList(host)
      : nothing
  }${
    host.combinedApply
      ? html`<div part="combined-actions">
          <button
            type="button"
            part="combined-apply"
            @click=${() => self.applyCombined()}
          >
            ${self.getUi('apply', 'Apply')}
          </button>
          <button
            type="button"
            part="combined-cancel"
            @click=${() => self.cancelCombined()}
          >
            ${self.getUi('cancel', 'Cancel')}
          </button>
        </div>`
      : nothing
  }`;
}
