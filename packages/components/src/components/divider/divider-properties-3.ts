import { systemClock } from './reliability.js';
import { type PropertyDeclarations } from 'lit';
import { DividerProperties2 } from './divider-properties-2.js';

/** Reactive properties group 3 of the divider. */
export class DividerProperties3 extends DividerProperties2 {
  static override properties: PropertyDeclarations = {
    for: { reflect: true },
    hideBelow: { attribute: 'hide-below', reflect: true },
    responsive: { reflect: true },
    resizable: { type: Boolean, reflect: true },
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    variant: { reflect: true },
    selfAlign: { attribute: 'self-align', reflect: true },
    pixelRatio: { state: true },
    sampling: { reflect: true },
    windowStart: { type: Number, attribute: 'window-start' },
    animateUpdates: { type: Boolean, attribute: 'animate-updates' },
    clock: { attribute: false },
    itemsProvider: { attribute: false },
    labelFormatter: { attribute: false },
    partsReady: { state: true },
    providing: { state: true },
    failure: { state: true },
    paused: { state: true },
  };

  /** How a long list is reduced: `window`, `sample` or `aggregate`. */
  declare sampling: string;

  /** First item of the window when `sampling` is `window`. */
  declare windowStart: number;

  /** Animates updates. When false the divider is static whatever the motion preference. */
  declare animateUpdates: boolean;

  /** Replaceable timer source for repeatable tests. */
  declare clock: {
    now(): number;
    setTimeout(callback: () => void, delay?: number): number;
    clearTimeout(handle: number | undefined): void;
  };

  /** Produces the items. A failure shows an error state and keeps the last good items. */
  declare itemsProvider:
    | (() =>
        | readonly (
            string | { label?: string; tone?: string; hidden?: boolean }
          )[]
        | Promise<
            readonly (
              string | { label?: string; tone?: string; hidden?: boolean }
            )[]
          >)
    | undefined;

  /** Custom label renderer. A throw is contained and the last good items stay. */
  declare labelFormatter:
    ((label: string, index: number) => string) | undefined;

  declare protected partsReady: boolean;

  declare protected providing: boolean;

  declare protected failure: unknown;

  /** True while `updateItems()` calls are queued instead of applied. */
  declare paused: boolean;

  declare pixelRatio: number;

  declare for: string | undefined;

  declare hideBelow: string | undefined;

  declare responsive: string | undefined;

  declare resizable: boolean;

  declare value: number | undefined;

  declare min: number | undefined;

  declare max: number | undefined;

  declare step: number | undefined;

  declare variant: string;

  declare selfAlign: string | undefined;

  constructor() {
    super();
    this.sampling = 'window';
    this.windowStart = 0;
    this.animateUpdates = true;
    this.clock = systemClock;
    this.itemsProvider = undefined;
    this.labelFormatter = undefined;
    this.partsReady = false;
    this.providing = false;
    this.failure = undefined;
    this.paused = false;
    this.resizable = false;
    this.variant = 'line';
    this.pixelRatio = 1;
  }
}
