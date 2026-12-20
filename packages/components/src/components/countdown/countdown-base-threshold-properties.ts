import type { PropertyDeclarations } from 'lit';
import { CountdownBaseReminderProperties } from './countdown-base-reminder-properties.js';

/** Warning, accessibility, keyboard and visibility properties of the countdown. */
export abstract class CountdownBaseThresholdProperties extends CountdownBaseReminderProperties {
  static override properties: PropertyDeclarations = {
    warningAt: { attribute: 'warning-at' },

    dangerAt: { attribute: 'danger-at' },

    compact: { type: Boolean, reflect: true },

    description: { reflect: true },

    textAlt: { attribute: 'text-alt', reflect: true },

    verbosity: { reflect: true },

    motion: { reflect: true },

    keys: { type: Boolean, reflect: true },

    keyStep: { attribute: 'key-step' },

    hint: { reflect: true },

    focusFallback: { attribute: 'focus-fallback' },

    hintOpen: { state: true },

    hideWhenFinished: { type: Boolean, attribute: 'hide-when-finished' },
  };

  declare warningAt: number | string | undefined;

  declare dangerAt: number | string | undefined;

  declare compact: boolean;

  declare description: string | undefined;

  declare textAlt: 'visible' | 'sr' | undefined;

  declare verbosity: 'off' | 'brief' | 'verbose';

  declare motion: 'auto' | 'reduce' | 'full';

  declare keys: boolean;

  declare keyStep: number | string | undefined;

  declare hint: string | undefined;

  declare focusFallback: string | undefined;

  declare private hintOpen: boolean;

  declare hideWhenFinished: boolean;

  constructor() {
    super();
    this.compact = false;
    this.verbosity = 'brief';
    this.motion = 'auto';
    this.keys = false;
    this.hintOpen = false;
    this.hideWhenFinished = false;
  }

}
