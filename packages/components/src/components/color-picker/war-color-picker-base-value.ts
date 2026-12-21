import { type WarColorPickerColor, normalize, type WarColorPickerFormat, serializeColor, type WarColorPickerValue } from './color.js';
import { features, type LayoutHost, type FormatHost } from './features.js';
import type { WarColorPickerTriggerProps, WarColorPickerPanel, WarColorPickerPosition, WarColorPickerValueEvent } from './types.js';
import { WarColorPickerBaseInternals } from './war-color-picker-base-internals.js';

/** Value, open state and commit behavior of the color picker. */
export abstract class WarColorPickerBaseValue extends WarColorPickerBaseInternals {
  /** Tells whether the picker opens as a modal or a bottom sheet. @exception default-path */
  protected get modalLike(): boolean {
    return this.displayMode === 'modal' || this.displayMode === 'bottom-sheet';
  }

  /** Tells whether an open modal waits for the user to confirm the color. @exception default-path */
  protected get confirming(): boolean {
    return this.modalLike && this.commitMode === 'confirm' && this.isOpen;
  }


  /** Stays in the core because the public API or its teardown runs currentValue synchronously. @exception sync-public-contract */
  get currentValue(): string {
    return this.formatAs(this.format);
  }

  /** Full-precision internal colour (HSV with unit alpha); never rounded. @exception sync-public-contract */
  getColor(): Required<WarColorPickerColor> {
    return normalize(this.color);
  }

  /** Stays in the core because the public API or its teardown runs formatAs synchronously. @exception sync-public-contract */
  protected formatAs(format: WarColorPickerFormat): string {
    const name = this.preferNamedOutput && format === 'hex' ? 'name' : format;
    return features.format
      ? features.format.format(this.color, name, this.formatOptions)
      : serializeColor(this.color, format as 'hex');
  }

  /** Stays in the core because the public API or its teardown runs isOpen synchronously. @exception sync-public-contract */
  get isOpen(): boolean {
    return !this.disabled && (this.open ?? this.internalOpen);
  }

  /** Stays in the core because the public API or its teardown runs triggerProps synchronously. @exception sync-public-contract */
  get triggerProps(): WarColorPickerTriggerProps {
    return {
      'aria-haspopup': 'dialog',
      'aria-expanded': this.isOpen ? 'true' : 'false',
      'aria-controls': this.panelId,
      onClick: () => this.requestOpen(!this.isOpen, 'trigger'),
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          this.requestOpen(!this.isOpen, 'trigger');
        }
      },
    };
  }

  /** Stays in the core because the public API or its teardown runs show synchronously. @exception sync-public-contract */
  show(): void {
    this.requestOpen(true, 'programmatic');
  }

  /** Stays in the core because the public API or its teardown runs hide synchronously. @exception sync-public-contract */
  hide(): void {
    this.requestOpen(false, 'programmatic');
  }

  /** Stays in the core because the public API or its teardown runs toggle synchronously. @exception sync-public-contract */
  toggle(): void {
    this.requestOpen(!this.isOpen, 'programmatic');
  }

  protected get panelList(): WarColorPickerPanel[] {
    return features.layout
      ? features.layout.panelList(this as unknown as LayoutHost)
      : this.panels
        ? [...this.panels]
        : ['area', 'hue', ...(this.showAlpha ? (['alpha'] as const) : [])];
  }

  /** Tells whether the alpha channel is enabled by showAlpha or the panels list. @exception default-path */
  protected get alphaEnabled(): boolean {
    return this.showAlpha || !!this.panels?.includes('alpha');
  }

  protected get position(): WarColorPickerPosition {
    return features.layout
      ? features.layout.position(this as unknown as LayoutHost)
      : this.sliderPosition;
  }

  protected input(color: WarColorPickerColor): void {
    this.draft = undefined;
    this.invalid = false;
    this.color = normalize({
      ...color,
      a: this.alphaEnabled ? (color.a ?? 1) : 1,
    });
    this.event<WarColorPickerValueEvent>('valueInput', {
      value: this.currentValue,
      format: this.format,
    });
    this.requestUpdate();
  }

  protected commit(before: WarColorPickerColor): void {
    if (this.confirming) {
      if (serializeColor(before, 'hsv') !== serializeColor(this.color, 'hsv'))
        this.event<WarColorPickerValueEvent>('draftChange', {
          value: this.currentValue,
          format: this.format,
        });
      this.requestUpdate();
      return;
    }
    if (serializeColor(before, 'hsv') !== serializeColor(this.color, 'hsv')) {
      const detail = { value: this.currentValue, format: this.format };
      this.event<WarColorPickerValueEvent>('valueChange', detail);
      this.onValueChange?.(detail);
      features.format?.committed(this as unknown as FormatHost);
      if (this.closeOnSelect) this.requestOpen(false, 'select');
    }
    if (this.value !== undefined) {
      const parsed = this.parseAny(this.value);
      if (parsed)
        this.color = normalize({
          ...parsed,
          a: this.alphaEnabled ? (parsed.a ?? 1) : 1,
        });
    }
    this.requestUpdate();
  }

  /** Parses a value, applies it as the current color and emits the change events. @exception default-path */
  protected setColor = (value: WarColorPickerValue): void => {
    if (this.disabled || this.readonly) return;
    const parsed = this.parseAny(value);
    if (!parsed) return;
    const before = this.color;
    this.input(parsed);
    this.commit(before);
  };
}
