import type { PropertyDeclarations } from 'lit';

import type { Message } from '@warlockcode/warui-core';

import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';

import { type WarAppearance, type WarTone } from '../../base/variants.js';

import type { WarChipBidi, WarChipVariant, WarChipSize } from './chip-types.js';

import { WarChipSelectionProperties } from './chip-properties-selection.js';

/** Declares the label, locale formatting and link properties of the chip. */
export abstract class WarChipContentProperties extends WarChipSelectionProperties {
  static override properties: PropertyDeclarations = {
    label: { reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
    tone: { reflect: true },
    color: { reflect: true },
    appearance: { reflect: true },
    avatar: { reflect: true },
    count: {
      reflect: true,
      converter: {
        fromAttribute: (text: string | null): number | undefined =>
          text === null ? undefined : Number(normalizeDigits(text.trim())),
        toAttribute: (value: unknown): string | null =>
          typeof value === 'number' || typeof value === 'string'
            ? String(value)
            : null,
      },
    },
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    date: { reflect: true },
    dateFormat: { attribute: false },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    unitSystem: { attribute: 'unit-system', reflect: true },
    abbreviate: { type: Number, reflect: true },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    bidi: { reflect: true },
    numberFormat: { attribute: false },
    messages: { attribute: false },
    countMax: { type: Number, attribute: 'count-max', reflect: true },
    clickable: { type: Boolean, reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    externalLabel: { attribute: 'external-label' },
  };

  declare label: string;
  declare variant: WarChipVariant;
  declare size: WarChipSize;
  declare tone: WarTone | undefined;
  declare color: string | undefined;
  declare appearance: WarAppearance | undefined;
  declare avatar: string | undefined;
  declare count: number | undefined;
  declare countMax: number;
  declare clickable: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare externalLabel: string | undefined;
  declare locale: string | undefined;
  declare numberingSystem: string | undefined;
  declare date: string | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare unitSystem: 'metric' | 'imperial' | undefined;
  declare abbreviate: number | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare bidi: WarChipBidi;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare messages: Readonly<Record<string, Message>> | undefined;

  constructor() {
    super();
    this.label = '';
    this.variant = 'default';
    this.size = 'md';
    this.countMax = 99;
    this.clickable = false;
    this.bidi = 'isolate';
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
  }
}
