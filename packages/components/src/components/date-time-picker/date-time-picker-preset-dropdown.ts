import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';

/** Executes renderPresetDropdown for WarDateTimePicker. */
export function renderPresetDropdown(host: DateTimePickerHost) {
  return host.renderFeature('presets', 'dropdown');
}

/** Executes withPresets for WarDateTimePicker. */
export function handleWithPresets(host: DateTimePickerHost, body: unknown) {
  const placement = host.presetPlacement ?? host.presetLayout ?? 'side';
  const layout =
    host.narrowPresets && host.presetBreakpoint ? 'dropdown' : placement;
  if (!host.presets?.length || layout === 'hidden') return body;
  if (layout === 'dropdown' || layout === 'top')
    return html`<div class="with-presets" data-preset-layout=${layout}>
      ${layout === 'dropdown' ? renderPresetDropdown(host) : host.renderPresets()}${body}
    </div>`;
  const calendar = host.presetCompact && !host.customOpen ? nothing : body;
  return html`<div class="with-presets" data-preset-layout=${layout}>
    ${layout === 'side' ? host.renderPresets() : nothing}${calendar}${
      layout === 'footer' ? host.renderPresets() : nothing
    }
  </div>`;
}
