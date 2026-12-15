import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarNumericTextBox } from '../war-numeric-text-box.js';

export function render(host: WarNumericTextBox) {
  const { min, max, value } = host;
  if (
    !(host.rangeBar || host.rangeBarEditable) ||
    typeof min !== 'number' ||
    typeof max !== 'number' ||
    max <= min
  )
    return nothing;
  const ratio = Math.min(1, Math.max(0, ((value ?? min) - min) / (max - min)));
  if (host.rangeBarEditable)
    return html`<input
      type="range"
      part="range"
      class="range"
      tabindex="-1"
      aria-hidden="true"
      min=${min}
      max=${max}
      step=${host.step || 1}
      .value=${String(value ?? min)}
      ?disabled=${host.disabled || host.readonly}
      @input=${(event: Event) =>
        host.setValue(Number((event.currentTarget as HTMLInputElement).value))}
    />`;
  return html`<div part="range-bar" class="bar" aria-hidden="true">
    <div
      class="fill"
      style=${styleMap({ inlineSize: `${ratio * 100}%` })}
    ></div>
  </div>`;
}
