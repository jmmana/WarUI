import {
  choice,
  iconButton,
  iconButtonExample as example,
  iconButtonSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F05',
    title: 'Floating and anchored placement',
    description:
      'anchor pins the button to a corner of a positioned container with --war-icon-button-offset and safe-area insets.',
    expectedBehavior: 'The button sits on the chosen corner of the card.',
    controls: [
      choice('anchor', 'Corner', 'top-end', [
        'top-end',
        'top-start',
        'bottom-end',
        'bottom-start',
      ]),
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const card = doc.createElement('div');
      card.style.cssText =
        'position:relative;min-height:8rem;border:1px solid currentColor';
      card.append(
        iconButton(doc, 'Favourite', [
          ['icon', 'heart'],
          ['anchor', String(v.anchor)],
        ]),
      );
      target.append(card);
    },
  },
  (frame) =>
    source(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'heart'],
      ['anchor', 'top-end'],
    ]),
);
