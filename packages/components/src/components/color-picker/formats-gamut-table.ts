import type { FormatHost } from './features.js';
import { html } from 'lit';
import type { WarColorPickerFormatOptions } from './formats-types.js';
import { gamutState } from './formats-registry.js';
import { SWITCHER_DEFAULT } from './formats-switcher.js';
import { formatColor } from './formats-serialize.js';

const PROBES = ['rec2020', 'p3', 'srgb'] as const;

export function detectGamut(h: FormatHost, o: WarColorPickerFormatOptions): void {
  if (!o.detectDisplayGamut || gamutState.has(h.ownerDocument)) return;
  gamutState.set(h.ownerDocument, true);
  const win = h.ownerDocument.defaultView;
  const found =
    PROBES.find((g) => win?.matchMedia?.(`(color-gamut: ${g})`).matches) ??
    'srgb';
  h.event('displayGamutDetected', { gamut: found });
  o.onDisplayGamutDetected?.(found);
}

const lastCopy = new WeakMap<object, string>();

export function table(h: FormatHost, o: WarColorPickerFormatOptions) {
  const color = h.getColor();
  const formats = o.formatTableFormats ?? SWITCHER_DEFAULT;
  const copy = async (format: string, text: string) => {
    const out = o.copyFormatter ? o.copyFormatter(format, text) : text;
    h.event('copy', { format, text: out });
    lastCopy.set(h, out);
    const nav = h.ownerDocument.defaultView?.navigator;
    if (nav?.clipboard?.writeText) await nav.clipboard.writeText(out);
    else h.event('copyFallback', { format, text: out });
  };
  return html`<table class="format-table">
    ${formats.map((f) => {
      const text = formatColor(color, f, o);
      return html`<tr>
        <th scope="row">${f}</th>
        <td>
          <input
            readonly
            aria-label=${`${f} value`}
            .value=${text}
            @focus=${(e: Event) => (e.target as HTMLInputElement).select()}
          />
        </td>
        <td>
          <button
            type="button"
            data-copy=${f}
            @click=${() => void copy(f, text)}
          >
            Copy
          </button>
        </td>
      </tr>`;
    })}
  </table>`;
}
