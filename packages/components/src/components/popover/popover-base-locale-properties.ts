import type { PropertyDeclarations } from 'lit';

import { WarElement } from '../../base/war-element.js';

import './popover-format.js';

import { type WarPopoverAdapter, type WarPopoverAdapterName } from './popover-adapters.js';


/** Locale, brand, data adapter, safe-area and phase properties of the popover. */
export abstract class WarPopoverBaseLocaleProperties extends WarElement {
  static override properties: PropertyDeclarations = {
    numberingSystem: { attribute: 'numbering-system' },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    testId: { attribute: 'test-id' },
    brand: {},
    accentPalette: { attribute: 'accent-palette' },
    dataAdapter: { attribute: 'data-adapter' },
    rawData: { attribute: false },
    maxItems: { type: Number, attribute: 'max-items' },
    lazyParts: {
      converter: { fromAttribute: (v: string | null) => v !== 'false' },
      attribute: 'lazy-parts',
    },
    boundary: {},
    safeArea: { type: Boolean, attribute: 'safe-area' },
    safeAreaPadding: { type: Number, attribute: 'safe-area-padding' },
    clock: { attribute: false },
    busyContent: { state: true },
    present: { state: true },
    phase: { state: true },
  };

  declare numberingSystem: string;
  declare calendar: string;
  declare timeZone: string;
  /** Overrides of the built-in strings, for example `{ popoverClose: 'Dismiss' }`. */
    declare messages: Record<string, string> | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal' | 'vertical';
  declare testId: string;
  /** Brand colour (`#hex`) or JSON `{color, radius, font, scheme}`: builds a full theme with contrast checks. */
    declare brand: string;
  /** Palette name (`okabe-ito`, `blues`...) or a comma separated list of `#hex` colours. */
    declare accentPalette: string;
  /** Adapter name or object that converts `rawData` to what the popover shows. */
    declare dataAdapter: WarPopoverAdapterName | WarPopoverAdapter | '';
  /** Data in the shape of the legacy model; shown through `adapter`. */
    declare rawData: unknown;
  /** Longest list rendered; the rest is summarised as text. 0 shows everything. */
    declare maxItems: number;
  /** Render the body only while the popover is open, so many instances stay light. */
    declare lazyParts: boolean;
  /** CSS selector, or element, that limits collision detection instead of the viewport. */
    declare boundary: string | Element | null;
  /** Keep the panel clear of notches and home indicators (`env(safe-area-inset-*)`). */
    declare safeArea: boolean;
  /** Extra pixels added to every safe-area inset. */
    declare safeAreaPadding: number;
  /** Time source used by statistics and persistence. */
    declare clock: (() => number) | undefined;
  declare private busyContent: unknown;
  declare protected present: boolean;
  declare private phase: 'closed' | 'opening' | 'open' | 'closing';

  /** Sets the locale and integration properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
      numberingSystem: '',
      calendar: '',
      timeZone: '',
      pseudoLocale: false,
      writingMode: 'horizontal',
      testId: '',
      brand: '',
      accentPalette: '',
      dataAdapter: '',
      maxItems: 0,
      lazyParts: true,
      boundary: null,
      safeArea: false,
      safeAreaPadding: 0,
      present: false,
      phase: 'closed',
    } satisfies Partial<Record<string, unknown>>);
  }
}
