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
    featureId: 'ICON-A06-F02',
    title: 'Light, dark and auto themes',
    description:
      'The theme attribute picks light, dark or auto, which follows the system, using color-scheme so nothing flickers.',
    expectedBehavior: 'Colours switch immediately.',
    controls: [choice('theme', 'Theme', 'auto', ['light', 'dark', 'auto'])],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Like', [
        ['icon', 'heart'],
        ['theme', String(v.theme)],
      ]);
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
      ['theme', 'auto'],
    ]),
);
