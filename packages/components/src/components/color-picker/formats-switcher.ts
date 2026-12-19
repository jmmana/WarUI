import type { FormatHost } from './features.js';
import { html } from 'lit';
import type { WarColorPickerTextFormat } from './formats-types.js';
import { detectGamut, table } from './formats-gamut-table.js';
import { gamutState, isNonCss } from './formats-registry.js';

export const SWITCHER_DEFAULT: WarColorPickerTextFormat[] = [
  'hex',
  'rgb',
  'hsl',
  'hsv',
];

function switchFormat(h: FormatHost, next: WarColorPickerTextFormat): void {
  const previous = h.inputFormat;
  if (next === previous) return;
  h.inputFormat = next;
  h.event('formatChange', { previous, next });
  h.requestUpdate();
}

/** Renders the format switcher control: cycle button, tabs or select. */
function renderFormatControl(h: FormatHost, list: string[]) {
  const variant = h.formatSwitcherVariant;
  return variant === 'cycle'
      ? html`<button
          type="button"
          data-action="cycle-format"
          aria-label="Color format"
          @click=${() =>
            switchFormat(
              h,
              list[(list.indexOf(h.inputFormat) + 1) % list.length]!,
            )}
        >
          ${h.inputFormat}
        </button>`
      : variant === 'tabs'
        ? html`<div role="tablist" aria-label="Color format">
            ${list.map(
              (f) =>
                html`<button
                  type="button"
                  role="tab"
                  aria-selected=${String(f === h.inputFormat)}
                  @click=${() => switchFormat(h, f)}
                >
                  ${f}
                </button>`,
            )}
          </div>`
        : html`<select
            aria-label="Color format"
            @change=${(event: Event) =>
              switchFormat(h, (event.target as HTMLSelectElement).value)}
          >
            ${list.map(
              (f) =>
                html`<option value=${f} ?selected=${f === h.inputFormat}>
                  ${f}
                </option>`,
            )}
          </select>`;
}


export function extras(h: FormatHost) {
  const list = h.formats ?? SWITCHER_DEFAULT;
  const o = h.formatOptions;
  detectGamut(h, o);
  const warn =
    o.showGamutWarning && gamutState.get(h)
      ? html`<span class="gamut-warning" role="status"
          >Out of gamut: clipped</span
        >`
      : undefined;
  const badge = isNonCss(h.inputFormat)
    ? html`<span class="non-css" role="note">Not a CSS format</span
        >${h.inputFormat === 'cmyk' && h.showApproximationNotice !== false ? html`<span class="approximation" role="note">Approximate, profile-free conversion</span>` : undefined}`
    : undefined;
  const grid = o.showFormatTable ? table(h, o) : undefined;
  if (!h.showFormatSwitcher) return html`${badge}${warn}${grid}`;
  const control = renderFormatControl(h, list);
  return html`${control}${badge}${warn}${grid}`;
}
