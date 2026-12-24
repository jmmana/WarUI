import type { WarColorPickerPanel, WarColorPickerOpenChange } from './types.js';
import { WarElement } from '../../base/war-element.js';
import { pickerStyles } from './styles.js';
import {
  features,
  type ResponsiveHost,
  type SwatchesHost,
  type OverlayHost,
} from './features.js';
import { type PropertyValues, html, nothing } from 'lit';
import { normalize } from './color.js';
import 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarColorPickerBaseRender } from './war-color-picker-base-render.js';

/**
 * Inline or anchored color editor. Values accept HSV objects or parsed strings.
 * @tag war-color-picker
 * @slot trigger - A focusable custom trigger; use trigger="custom".
 * @slot eyedropper - Optional host-provided eyedropper.
 * @fires valueInput - Continuous color preview ({value, format}).
 * @fires valueChange - Committed color ({value, format}).
 * @fires openChange - Open request ({open, reason}).
 * @fires draftChange - Uncommitted color in confirm mode ({value, format}).
 * @fires pickerResize - Responsive size change, at most once per frame ({width, height, density}).
 * @fires displayModeChange - Adaptive rule switch ({previous, next, rule}).
 * @fires invalidInput - Rejected text ({value}).
 */
export class WarColorPicker extends WarColorPickerBaseRender {
  static readonly formAssociated = true;

  static override styles = [WarElement.styles, pickerStyles];

  constructor() {
    super();
  }

  private readonly reevaluate = () =>
    features.responsive?.applyAdaptive(this as unknown as ResponsiveHost);

  /** Remembers which panel holds the focus before the update. @exception default-path */
  protected override willUpdate(changed: PropertyValues<this>): void {
    this.focusPanel = (
      this.shadowRoot?.activeElement?.closest(
        '[data-panel]',
      ) as HTMLElement | null
    )?.dataset.panel as WarColorPickerPanel | undefined;
    // The eyedropper code arrives when asked for; a failed load is tried again.
    if (
      !features.intel &&
      (this.eyedropper || this.panels?.includes('eyedropper'))
    )
      void import('./war-color-picker-eyedropper.js').then(
        () => this.requestUpdate(),
        () => this.warn('Eyedropper failed to load.'),
      );
    if (
      changed.has('adaptiveRules') &&
      (this.adaptiveRules || this.adaptiveBase)
    )
      features.responsive?.applyAdaptive(this as unknown as ResponsiveHost);
    if (!this.initialized || changed.has('value')) {
      const parsed = this.parseAny(this.value ?? this.defaultValue);
      if (parsed) {
        if (!this.alphaEnabled && (parsed.a ?? 1) < 1)
          this.warn('Alpha is disabled.');
        this.color = normalize({
          ...parsed,
          a: this.alphaEnabled ? (parsed.a ?? 1) : 1,
        });
      }
    }
    if (!this.initialized) {
      this.internalOpen = this.defaultOpen;
      this.initialized = true;
    }
    if (this.disabled || this.readonly) this.cancelGesture();
    if (this.disabled && (this.open ?? this.internalOpen)) {
      this.internalOpen = false;
      this.event<WarColorPickerOpenChange>('openChange', {
        open: false,
        reason: 'programmatic',
      });
    }
    if (changed.has('showAlpha') && !this.alphaEnabled && this.color.a < 1) {
      const before = this.color;
      this.color = { ...this.color, a: 1 };
      if (!this.disabled && !this.readonly) this.commit(before);
    }
  }

  /** Repaints the canvases and runs the loaded features after each update. @exception default-path */
  protected override updated(changed: PropertyValues<this>): void {
    this.paint();
    for (const f of features.after) f(this as unknown as SwatchesHost);
    features.responsive?.watchSize(this as unknown as ResponsiveHost);
    this.syncInert();
    this.syncInput();
    this.wireCustomTrigger();
    features.overlay?.updated(this as unknown as OverlayHost, changed);
  }

  /** Registers the document listeners that close and reposition the popup. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    this.ownerDocument.addEventListener('pointerdown', this.outside, true);
    this.ownerDocument.addEventListener('keydown', this.escape);
    this.ownerDocument.addEventListener('scroll', this.reposition, true);
    this.ownerDocument.defaultView?.addEventListener('resize', this.reposition);
    this.ownerDocument.addEventListener('pointermove', this.move);
    this.ownerDocument.addEventListener('pointerup', this.release);
    this.ownerDocument.addEventListener('pointercancel', this.cancel);
  }

  /** Stays in the core because the public API or its teardown runs disconnectedCallback synchronously. @exception sync-public-contract */
  override disconnectedCallback(): void {
    this.ownerDocument.removeEventListener('pointerdown', this.outside, true);
    this.ownerDocument.removeEventListener('keydown', this.escape);
    this.ownerDocument.removeEventListener('scroll', this.reposition, true);
    this.ownerDocument.defaultView?.removeEventListener(
      'resize',
      this.reposition,
    );
    this.ownerDocument.removeEventListener('pointermove', this.move);
    this.ownerDocument.removeEventListener('pointerup', this.release);
    this.ownerDocument.removeEventListener('pointercancel', this.cancel);
    this.observer?.disconnect();
    this.cancelGesture();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    for (const list of this.adaptiveLists)
      list.removeEventListener('change', this.reevaluate);
    this.adaptiveLists = [];
    this.syncInertOff();
    features.teardown?.(this);
    super.disconnectedCallback();
  }

  protected override render() {
    return html`${this.renderStyles()}${
      this.displayMode === 'inline'
        ? nothing
        : features.overlay?.trigger(this as unknown as OverlayHost)
    }${this.renderPanelBody()}`;
  }
}

defineWarElement('color-picker', WarColorPicker);
