import type { PropertyDeclarations } from 'lit';

import { pseudo, type WarInputGroupSuggestion } from './input-group-model.js';

import { WarInputGroupBaseFormatProperties } from './input-group-base-format-properties.js';

/** Declares the appearance, accessibility, error and private state properties of the input group. */
export abstract class WarInputGroupBaseStateProperties extends WarInputGroupBaseFormatProperties {
  static override properties: PropertyDeclarations = {
    motion: { reflect: true },
    touchTargets: {
      type: Boolean,
      attribute: 'touch-targets',
      reflect: true,
    },
    theme: { reflect: true },
    brand: {},
    palette: { attribute: false },
    fontScale: { type: Number, attribute: 'font-scale' },
    locale: {},
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    numberingSystem: { attribute: 'numbering-system' },
    currency: {},
    unit: {},
    messages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode', reflect: true },
    emptyContent: { attribute: 'empty-content' },
    invalid: { type: Boolean },
    errorState: { attribute: 'error-state' },
    clock: { attribute: false },
    testId: { attribute: 'test-id' },
    showStatesAsText: { type: Boolean, attribute: 'text-alternative' },
    open: { state: true },
    revealed: { state: true },
    narrow: { state: true },
    pending: { state: true },
    options_: { state: true },
    active: { state: true },
    tags: { state: true },
    activeFilters: { state: true },
    outcome: { state: true },
    announcement: { state: true },
    isTouched: { state: true },
  };

  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  declare brand: string;
  declare palette: readonly string[] | undefined;
  declare fontScale: number;
  declare locale: string;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string;
  declare timeZone: string;
  declare numberingSystem: string;
  declare currency: string;
  declare unit: string;
  declare messages: Record<string, string> | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl';
  declare emptyContent: string;
  declare invalid: boolean;
  declare errorState: string;
  declare clock: (() => number) | undefined;
  declare testId: string;
  declare showStatesAsText: boolean;
  declare private open: '' | 'menu' | 'suggest' | 'confirm';
  declare private revealed: boolean;
  declare private narrow: boolean;
  declare private pending: string;
  declare private options_: readonly WarInputGroupSuggestion[];
  declare private active: number;
  declare tags: string[];
  declare activeFilters: string[];
  declare private outcome: '' | 'done' | 'failed' | 'copied';
  declare private announcement: string;
  declare private isTouched: boolean;

  constructor() {
    super();
    Object.assign(this, {
      motion: 'auto',
      touchTargets: false,
      theme: 'auto',
      brand: '',
      fontScale: 1,
      locale: '',
      calendar: '',
      timeZone: '',
      numberingSystem: '',
      currency: '',
      unit: '',
      pseudoLocale: false,
      writingMode: 'horizontal-tb',
      emptyContent: '',
      invalid: false,
      errorState: '',
      testId: '',
      showStatesAsText: false,
      open: '',
      revealed: false,
      narrow: false,
      pending: '',
      options_: [],
      active: -1,
      tags: [],
      activeFilters: [],
      outcome: '',
      announcement: '',
      isTouched: false,
    } satisfies Partial<Record<string, unknown>>);
  }
}
