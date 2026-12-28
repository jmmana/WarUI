/**
 * DateTimePicker range/date presets panel, dropdown, pinning, hints, and custom builder.
 * Roadmap IDs: DATE-A08-F01, DATE-A08-F02, DATE-A08-F03, DATE-A08-F04.
 */
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { resolvePreset, type WarDateTimePickerPreset } from '../presets.js';
import type { WarDateTimePicker } from '../war-date-time-picker.js';

interface PresetsHost {
  getUi(key: string, fallback: string, values?: Record<string, string | number>): string;
  readonly staged: string | undefined;
  readonly locked: boolean;
  readonly pinned: string[];
  customOpen: boolean;
  applyPreset(id: string): void;
  getActivePreset(): string | undefined;
  getPresetList(): WarDateTimePickerPreset[];
  getPresetLabel(preset: WarDateTimePickerPreset): string;
  getPresetContext(): Parameters<typeof resolvePreset>[1];
  isPresetAllowed(range: { start: string; end: string }): boolean;
  handleChoosePreset(id: string): void;
  handlePreviewPreset(range?: { start: string; end: string }): void;
  togglePinnedPreset(id: string): void;
  formatDay(day: string): string;
  text(key: string): string;
  handlePresetKey(event: KeyboardEvent): void;
}

const internal = (host: WarDateTimePicker) => host as unknown as PresetsHost;

/** Renders the preset dropdown. */
function renderPresetDropdown(host: WarDateTimePicker) {
  const self = internal(host);
  return html`<label part="preset-dropdown"
    >${host.presetDropdownLabel ?? 'Presets'}
    <select
      @change=${(e: Event) => {
        const id = (e.target as HTMLSelectElement).value;
        if (id) self.handleChoosePreset(id);
      }}
    >
      <option value="">-</option>
      ${self
        .getPresetList()
        .map(
          (preset) =>
            html`<option value=${preset.id} ?disabled=${preset.disabled}>
              ${self.getPresetLabel(preset)}
            </option>`,
        )}
    </select></label
  >`;
}

/** Renders the pin toggle of a preset. */
function renderPresetPin(host: WarDateTimePicker, preset: WarDateTimePickerPreset) {
  const self = internal(host);
  return html`<span
    part="preset-pin"
    role="button"
    tabindex="0"
    aria-pressed=${self.pinned.includes(preset.id) ? 'true' : 'false'}
    aria-label=${`Pin ${self.getPresetLabel(preset)}`}
    @click=${(e: Event) => {
      e.stopPropagation();
      self.togglePinnedPreset(preset.id);
    }}
    >${self.pinned.includes(preset.id) ? '★' : '☆'}</span
  >`;
}

/** Renders one preset button with its optional group heading, pin and hint. */
function renderPresetButton(
  host: WarDateTimePicker,
  preset: WarDateTimePickerPreset,
  active: string | undefined,
  heading: string | undefined,
) {
  const self = internal(host);
  const range = resolvePreset(preset, self.getPresetContext());
  return html`${
      heading ? html`<div part="preset-group">${heading}</div>` : nothing
    }<button
      type="button"
      part="preset"
      data-preset=${preset.id}
      aria-pressed=${preset.id === active ? 'true' : 'false'}
      aria-keyshortcuts=${ifDefined(preset.key)}
      title=${ifDefined(preset.description)}
      ?disabled=${self.locked || preset.disabled || !range || !self.isPresetAllowed(range)}
      @click=${() => {
        self.handleChoosePreset(preset.id);
      }}
      @pointerenter=${() => self.handlePreviewPreset(range)}
      @pointerleave=${() => self.handlePreviewPreset(undefined)}
      @focus=${() => self.handlePreviewPreset(range)}
      @blur=${() => self.handlePreviewPreset(undefined)}
    >
      ${host.presetTemplate ? host.presetTemplate(preset, range ?? undefined) : self.getPresetLabel(preset)}${host.pinnablePresets ? renderPresetPin(host, preset) : nothing}${
        host.presetHints && range
          ? html`<small
              >${self.formatDay(range.start)} –
              ${self.formatDay(range.end)}</small
            >`
          : nothing
      }
    </button>`;
}

/** Renders the custom "last N units" preset builder. */
function renderPresetBuilder(host: WarDateTimePicker) {
  const self = internal(host);
  return html`<div part="preset-builder">
    <label
      >${self.text('lastN')}
      <input type="number" min="1" value="3" size="3"
    /></label>
    <select aria-label=${self.getUi('unit', 'Unit')}>
      <option value="day">${self.getUi('unitDay', 'day')}</option>
      <option value="week">${self.getUi('unitWeek', 'week')}</option>
      <option value="month">${self.getUi('month', 'month')}</option>
    </select>
    <button
      type="button"
      part="preset-build"
      @click=${(event: Event) => {
        const box = (event.target as HTMLElement).parentElement!;
        self.handleChoosePreset(
          `last:${box.querySelector('input')!.value}:${box.querySelector('select')!.value}`,
        );
      }}
    >
      ${self.text('apply')}
    </button>
  </div>`;
}

/** Renders the staged-apply and custom-range buttons. */
function renderPresetFooter(host: WarDateTimePicker) {
  const self = internal(host);
  return html`${
      host.presetApply === 'staged'
        ? html`<button
            type="button"
            part="preset-apply"
            ?disabled=${!self.staged}
            @click=${() => {
              if (self.staged) self.applyPreset(self.staged);
            }}
          >
            ${self.text('apply')}
          </button>`
        : nothing
    }
    ${
      host.presetCompact && !self.customOpen
        ? html`<button
            type="button"
            part="custom-range"
            @click=${() => {
              self.customOpen = true;
            }}
          >
            ${self.text('customRange')}
          </button>`
        : nothing
    }`;
}

/** Renders the preset ranges list and dropdown. */
export function render(host: WarDateTimePicker, slot?: string) {
  const self = internal(host);
  if (slot === 'dropdown') return renderPresetDropdown(host);
  const active = self.staged ?? self.getActivePreset();
  let group: string | undefined;
  return html`<div
    part="presets"
    role="group"
    aria-label=${self.text('presets')}
    @keydown=${(e: KeyboardEvent) => self.handlePresetKey(e)}
  >
    ${self.getPresetList().map((preset) => {
      const heading = preset.group !== group ? preset.group : undefined;
      group = preset.group;
      return renderPresetButton(host, preset, active, heading);
    })}
    ${host.presetBuilder ? renderPresetBuilder(host) : nothing}
    ${renderPresetFooter(host)}
  </div>`;
}
