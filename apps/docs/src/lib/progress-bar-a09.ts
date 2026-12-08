import { progressPseudoLocalize } from '@warlockcode/warui';
import { advance, progressFeatures } from './progress-bar-features.js';

export const progressA09 = progressFeatures('A09', {
  F01: {
    title: 'Right-to-left mirroring',
    text: 'The fill starts on the right.',
    props: { value: 40, dir: 'rtl', interactive: true },
  },
  F02: {
    title: 'Translatable strings',
    text: 'Any built-in string can be replaced.',
    props: {
      value: 40,
      controls: true,
      messages: {
        progressBarPause: 'Anhalten',
        progressBarCancel: 'Abbrechen',
      },
    },
  },
  F03: {
    title: 'Locale number formatting',
    text: 'Separators follow the language.',
    props: {
      value: 1500000,
      max: 2000000,
      'value-format': 'fraction',
      'show-value': true,
      lang: 'de-DE',
    },
  },
  F04: {
    title: 'Dates, times and calendars',
    text: 'The finishing time is written for the locale.',
    props: { value: 5, 'show-eta': true },
    actions: [advance],
  },
  F05: {
    title: 'Bidirectional text',
    text: 'Mixed-direction labels stay in order.',
    props: { value: 40, heading: 'ملف report-v2.pdf' },
  },
  F06: {
    title: 'Numbering systems and digits',
    text: 'Choose digits with the locale extension.',
    props: { value: 42, 'show-value': true, lang: 'en-u-nu-thai' },
  },
  F07: {
    title: 'Plural-aware messages',
    text: 'Item counts use plural rules.',
    props: { value: 40, 'remaining-items': 2 },
    actions: [
      [
        'One fewer',
        (el) => (el.remainingItems = Math.max(0, (el.remainingItems ?? 0) - 1)),
      ],
    ],
  },
  F08: {
    title: 'Locale switching at run time',
    text: 'Text updates when lang changes.',
    props: { value: 40, controls: true },
    actions: [
      ['Español', (el) => (el.lang = 'es')],
      ['English', (el) => (el.lang = 'en')],
    ],
  },
  F09: {
    title: 'Currency and unit localisation',
    text: 'Values are written as currency.',
    props: {
      value: 650,
      max: 1000,
      'value-format': 'fraction',
      'show-value': true,
      'format-options': { style: 'currency', currency: 'EUR' },
    },
  },
  F10: {
    title: 'Locale-aware sorting and labels',
    text: 'The legend sorts by language rules.',
    props: {
      legend: true,
      'sort-legend': true,
      segments: [
        { value: 20, label: 'Zeta' },
        { value: 30, label: 'Árbol' },
        { value: 10, label: 'Nube' },
      ],
    },
  },
  F11: {
    title: 'Pseudo-locale and layout testing',
    text: 'Long accented text tests the layout.',
    props: { value: 40, controls: true },
    setup(element) {
      element.messages = {
        progressBarPause: progressPseudoLocalize('Pause'),
        progressBarCancel: progressPseudoLocalize('Cancel'),
      };
    },
  },
  F12: {
    title: 'Vertical and complex scripts',
    text: 'The bar can run vertically.',
    props: { value: 60, orientation: 'vertical', interactive: true },
  },
});
