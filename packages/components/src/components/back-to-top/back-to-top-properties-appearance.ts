import type { PropertyDeclarations } from 'lit';


import type { Message } from '@warlockcode/warui-core';

import { enabledAttribute } from './back-to-top-constants.js';

import { BackToTopPropertiesBehavior } from './back-to-top-properties-behavior.js';

/** Declares the first group of properties of the war component: BackToTopPropertiesAppearance. */
export abstract class BackToTopPropertiesAppearance extends BackToTopPropertiesBehavior {
  static override properties: PropertyDeclarations = {
    confirmMessage: { attribute: 'confirm-message' },
    disabled: { converter: enabledAttribute, reflect: true },
    loading: { converter: enabledAttribute, reflect: true },
    resetOnRoute: { converter: enabledAttribute, attribute: 'reset-on-route' },
    shortcut: {},
    printHidden: { converter: enabledAttribute, attribute: 'print-hidden', reflect: true },
    textAlternative: { attribute: 'text-alternative' },
    announceLevel: { attribute: 'announce-level', reflect: true },
    showOnFocus: { converter: enabledAttribute, attribute: 'show-on-focus', reflect: true },
    motion: { reflect: true },
    touchTargets: { converter: enabledAttribute, attribute: 'touch-targets', reflect: true },
    locale: { reflect: true },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    bidi: { reflect: true },
    isolate: { type: Boolean, reflect: true },
    messageFormat: { attribute: false },
    pseudoLocale: { attribute: 'pseudo-locale', reflect: true },
    collator: { attribute: false },
    abbreviate: { type: Boolean, reflect: true },
    maxChars: { type: Number, attribute: 'max-chars' },
    writingMode: { attribute: 'writing-mode', reflect: true },
  };
  declare confirmMessage: string;
  declare disabled: boolean;
  declare loading: boolean;
  declare resetOnRoute: boolean;
  declare shortcut: string | undefined;
  declare printHidden: boolean;
  declare textAlternative: string | undefined;
  declare announceLevel: 'off' | 'polite' | 'assertive';
  declare showOnFocus: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare locale: string;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string;
  declare timeZone: string;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare unitSystem: 'metric' | 'imperial' | '';
  declare bidi: 'auto' | 'ltr' | 'rtl';
  declare isolate: boolean;
  declare messageFormat: Message | undefined;
  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full';
  declare collator: Intl.CollatorOptions | undefined;
  declare abbreviate: boolean;
  declare maxChars: number;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | 'sideways-rl' | 'sideways-lr';
  constructor() {
    super();
    this.confirmMessage = '';
    this.disabled = false;
    this.loading = false;
    this.resetOnRoute = false;
    this.printHidden = true;
    this.textAlternative = '';
    this.announceLevel = 'polite';
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = true;
    this.locale = '';
    this.calendar = '';
    this.timeZone = '';
    this.numberingSystem = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.pseudoLocale = 'off';
    this.abbreviate = false;
    this.maxChars = 24;
    this.writingMode = 'horizontal-tb';
  }
}
