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
    featureId: 'ICON-A06-F04',
    title: 'Density and size scales',
    description:
      'density (compact, comfortable, spacious) and size (xs-xl) change spacing and icon size; the touch target stays safe.',
    expectedBehavior: 'Spacing and sizes change.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Like', [
        ['icon', 'heart'],
        ['density', String(v.density)],
        ['size', String(v.size)],
        ['touch-target', true],
      ]);
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Like'],
      ['icon', 'heart'],
      ['density', 'comfortable'],
      ['size', 'md'],
    ]),
);
