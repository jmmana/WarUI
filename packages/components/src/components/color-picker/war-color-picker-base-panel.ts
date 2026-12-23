import type { WarColorPickerSlotContext, WarColorPickerPanel } from './types.js';
import { html, nothing } from 'lit';
import { features, type FormatHost, type FieldsHost, type SwatchesHost, type LayoutHost, type PickerHost } from './features.js';
import type { WarColorPickerValue } from './color.js';
import { WarColorPickerBaseGestures } from './war-color-picker-base-gestures.js';

/** Text input and panel rendering of the color picker. */
export abstract class WarColorPickerBasePanel extends WarColorPickerBaseGestures {
  protected get context(): WarColorPickerSlotContext {
    return {
      value: this.currentValue,
      open: this.isOpen,
      setValue: this.setColor,
    };
  }

  protected textInput() {
    return html`<input
        aria-label=${this.inputFormat === 'hex' ? 'Hex color' : 'Color value'}
        aria-invalid=${String(this.invalid)}
        aria-describedby=${this.invalid ? `${this.panelId}-error` : nothing}
        ?disabled=${this.disabled}
        ?readonly=${this.readonly}
        @input=${(event: Event) => {
          this.draft = (event.target as HTMLInputElement).value;
        }}
        @focus=${() => {
          if (this.openOnFocus) this.requestOpen(true, 'trigger');
        }}
        @blur=${() => this.commitText()}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            this.commitText();
          }
          if (event.key === 'Escape') {
            this.draft = undefined;
            this.invalid = false;
            this.requestUpdate();
          }
        }}
      />${features.format?.extras(this as unknown as FormatHost)}${this.invalid ? html`<span id=${`${this.panelId}-error`} role="alert">Enter a valid color value.</span>` : nothing}`;
  }

  protected commitText(): void {
    if (this.draft === undefined || this.disabled || this.readonly) return;
    const text = this.draft;
    let value: WarColorPickerValue | undefined;
    try {
      value = this.parseInput ? this.parseInput(text) : this.parseAny(text);
    } catch {
      value = undefined;
    }
    const parsed = value === undefined ? undefined : this.parseAny(value);
    if (!parsed) {
      this.invalid = true;
      this.event('invalidInput', { value: text });
      this.requestUpdate();
      return;
    }
    this.invalid = false;
    this.draft = undefined;
    this.setColor(parsed);
  }

  /** Copies the current color into the text inputs that are not being edited. @exception default-path */
  protected syncInput(): void {
    for (const input of this.shadowRoot?.querySelectorAll<HTMLInputElement>(
      'input:not([data-f])',
    ) ?? []) {
      if (this.draft !== undefined) continue;
      const start = input.selectionStart,
        end = input.selectionEnd,
        focused = this.shadowRoot?.activeElement === input;
      const text = this.formatAs(this.inputFormat);
      if (input.value !== text) input.value = text;
      if (focused && start !== null && end !== null)
        input.setSelectionRange(
          Math.min(start, text.length),
          Math.min(end, text.length),
        );
    }
  }

  /** Renders the area, hue or alpha slider section of a panel. @exception default-path */
  protected renderSliderPanel(panel: WarColorPickerPanel) {
    const area = panel === 'area',
      alpha = panel === 'alpha';
    const value = area ? this.color.s : alpha ? this.color.a : this.color.h;
    const text = area
      ? `${Math.round(this.color.s)} percent saturation, ${Math.round(this.color.v)} percent value`
      : alpha
        ? `${Math.round(this.color.a * 100)} percent opacity`
        : `${Math.round(this.color.h)} degrees hue`;
    return html`<section data-panel=${panel} aria-label=${panel}>
      <div
        class=${area ? 'area' : `slider ${panel}`}
        role="slider"
        aria-label=${area ? 'Saturation and value' : alpha ? 'Opacity' : 'Hue'}
        aria-valuemin="0"
        aria-valuemax=${area ? 100 : alpha ? 1 : 360}
        aria-valuenow=${value}
        aria-valuetext=${text}
        aria-orientation=${area ? 'horizontal' : this.sliderOrientation}
        aria-disabled=${String(this.disabled)}
        aria-readonly=${String(this.readonly)}
        tabindex=${this.disabled ? -1 : 0}
        @pointerdown=${(event: PointerEvent) => this.begin(event, panel)}
        @keydown=${(event: KeyboardEvent) => this.key(event, panel)}
      >
        <canvas data-paint=${panel} aria-hidden="true"></canvas
        ><span class="thumb" aria-hidden="true"></span>
      </div>
    </section>`;
  }

  /** Renders one panel, using the slotted content when the page provides it. @exception default-path */
  protected panel(panel: WarColorPickerPanel) {
    const custom = this.panelSlots[panel];
    if (custom)
      return html`<section
        data-panel=${panel}
        class=${panel}
        aria-label=${panel}
      >
        ${custom(this.context)}
      </section>`;
    if (panel === 'inputs')
      return html`<section
        data-panel=${panel}
        class="inputs"
        aria-label="Color input"
      >
        ${this.showHexField ? nothing : this.textInput()}${features.fields?.render(this as unknown as FieldsHost)}
      </section>`;
    if (panel === 'gradient')
      return features.gradient?.render(this as unknown as SwatchesHost);
    if (panel === 'insights')
      return features.intel?.render(this as unknown as FieldsHost);
    if (panel === 'swatches')
      return features.swatches?.render(this as unknown as SwatchesHost);
    if (panel === 'preview' || panel === 'eyedropper')
      return features.layout?.extra(this as unknown as LayoutHost, panel);
    if (panel === 'area' && this.variant !== 'square' && features.disc)
      return features.disc.render(this as unknown as PickerHost);
    return this.renderSliderPanel(panel);
  }
}
