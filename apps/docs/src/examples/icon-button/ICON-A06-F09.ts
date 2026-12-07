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
    featureId: 'ICON-A06-F09',
    title: 'Typography and number styling',
    description:
      'font-scale scales label and badge text, --war-font-family sets the font, and badge numbers use tabular figures.',
    expectedBehavior: 'Text changes and stays readable.',
    controls: [
      number('scale', 'Font scale', 1, 0.5, 3),
      choice('font', 'Font', 'inherit', ['inherit', 'serif', 'monospace']),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Inbox', [
        ['icon', 'bell'],
        ['badge', '128'],
        ['show-label', true],
        ['font-scale', Number(v.scale)],
      ]);
      btn.style.setProperty('--war-font-family', String(v.font));
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Inbox'],
      ['icon', 'bell'],
      ['badge', '128'],
      ['show-label', true],
      ['font-scale', 1],
    ]),
);
