import {
  check,
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F03',
    title: 'Locale number formatting',
    description:
      'Counts format according to the chip locale and numberFormat options (including compact notation) independently of the surrounding page language.',
    expectedBehavior:
      'Change locale or toggle compact notation to see localised group separators and compact suffixes.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR', 'ja-JP']),
      check('compact', 'Compact notation', false),
    ],
    render(target, { locale, compact }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Downloads'],
        ['locale', String(locale)],
        ['count', '12500'],
        ['count-max', '999999'],
      ]) as HTMLElement & { numberFormat?: Intl.NumberFormatOptions };
      if (compact) el.numberFormat = { notation: 'compact' };
      target.append(row(doc, el));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Downloads'],
      ['locale', 'de-DE'],
      ['count', '12500'],
      ['count-max', '999999'],
    ]),
);
