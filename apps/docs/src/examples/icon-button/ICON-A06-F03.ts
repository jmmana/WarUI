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
    featureId: 'ICON-A06-F03',
    title: 'High-contrast theme',
    description:
      'theme="high-contrast" uses system colours, thick borders, a heavy focus ring and an underline cue on pressed state.',
    expectedBehavior: 'Borders and focus become stronger.',
    controls: [
      choice('theme', 'Theme', 'high-contrast', [
        'light',
        'dark',
        'high-contrast',
      ]),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
        ['active', true],
        ['theme', String(v.theme)],
      ]);
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
      ['theme', 'high-contrast'],
    ]),
);
