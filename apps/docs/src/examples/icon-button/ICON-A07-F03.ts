import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F03',
    title: 'Locale number formatting',
    description:
      'A numeric badge follows locale, grouping, compact notation and the numbering system, independent of the page language.',
    expectedBehavior: 'Numbers change format everywhere.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'ar-EG', 'hi-IN']),
      choice('format', 'Format', 'decimal', ['decimal', 'compact', 'percent']),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Inbox', [
        ['icon', 'bell'],
        ['badge', v.format === 'percent' ? '0.256' : '1234567'],
        ['locale', String(v.locale)],
        ['badge-format', String(v.format)],
      ]);
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Inbox'],
      ['icon', 'bell'],
      ['badge', '1234'],
      ['locale', 'de-DE'],
    ]),
);
