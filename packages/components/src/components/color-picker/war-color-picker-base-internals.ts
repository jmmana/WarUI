import type { WarColorPickerDisplayMode, WarColorPickerPanel, WarColorPickerOpenReason } from './types.js';
import { type WarColorPickerColor, normalize, type WarColorPickerValue, parseColor } from './color.js';
import type { WarColorPickerFormatOptions } from './formats.js';
import { features, type FormatHost, type OverlayHost } from './features.js';
import type { WarElement } from '../../base/war-element.js';
import { WarColorPickerBaseFormats } from './war-color-picker-base-formats.js';

export type Surface =
  | WarColorPickerPanel
  | 'wheel'
  | 'ring'
  | 'inner'
  | 'tri'
  | 'value';
let nextId = 0;

/** Private state and the overlay stubs of the color picker. */
export abstract class WarColorPickerBaseInternals extends WarColorPickerBaseFormats {
  protected density: 'default' | 'compact' = 'default';

  protected resizeObserver: ResizeObserver | undefined;

  protected resizeFrame = 0;

  protected lastSize = '';

  protected adaptiveBase: WarColorPickerDisplayMode | undefined;

  protected adaptiveLists: MediaQueryList[] = [];

  protected baseline: WarColorPickerColor | undefined;

  protected inerted: HTMLElement[] = [];

  protected color = normalize({ h: 215, s: 76, v: 96 });

  protected internalOpen = false;

  protected wasOpen = false;

  protected initialized = false;

  protected invalid = false;

  protected draft: string | undefined;

  protected gesture:
    | {
        start: WarColorPickerColor;
        panel: Surface;
        target: HTMLElement;
        pointerId: number;
        x: number;
        y: number;
        lock?: 'x' | 'y';
      }
    | undefined;

  protected readonly panelId = `war-color-picker-panel-${++nextId}`;

  protected geometry = { x: 0, y: 0, width: 240 };

  protected observer: ResizeObserver | undefined;

  protected returnTarget: HTMLElement | undefined;

  protected warnings = new Set<string>();

  protected focusPanel: WarColorPickerPanel | undefined;

  /** Assembles the format options that the public `value` getter passes to the formatter. @exception sync-public-contract */
  protected get formatOptions(): WarColorPickerFormatOptions {
    const self = this as unknown as Record<string, unknown>;
    return Object.fromEntries(
      [...(this.constructor as typeof WarElement).elementProperties.keys()].map((key) => [
        key,
        self[key as string],
      ]),
    );
  }

  protected parseAny(
    value: WarColorPickerValue,
  ): WarColorPickerColor | undefined {
    return features.format
      ? features.format.parseValue(this as unknown as FormatHost, value)
      : parseColor(value);
  }

  protected warn(message: string): void {
    if (this.warnings.has(message)) return;
    this.warnings.add(message);
    console.warn(`WarColorPicker: ${message}`);
  }

  protected event<T>(name: string, detail: T): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    this.emit(
      name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
      detail,
    );
  }

  protected readonly outside = (event: PointerEvent) =>
    features.overlay?.outside(this as unknown as OverlayHost, event);

  protected readonly escape = (event: KeyboardEvent) =>
    features.overlay?.escape(this as unknown as OverlayHost, event);

  protected get triggerElement(): HTMLElement | undefined {
    return features.overlay?.triggerElement(this as unknown as OverlayHost);
  }

  protected requestOpen(open: boolean, reason: WarColorPickerOpenReason): void {
    features.overlay?.requestOpen(this as unknown as OverlayHost, open, reason);
  }

  protected swipeStart: { id: number; y: number } | undefined;

  protected syncInertOff(): void {
    features.overlay?.inertOff(this as unknown as OverlayHost);
  }

  protected syncInert(): void {
    features.overlay?.inert(this as unknown as OverlayHost);
  }

  protected wireCustomTrigger(): void {
    features.overlay?.wireTrigger(this as unknown as OverlayHost);
  }

  protected readonly reposition = () =>
    features.overlay?.position(this as unknown as OverlayHost);
}
