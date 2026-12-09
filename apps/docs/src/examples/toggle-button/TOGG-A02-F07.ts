import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F07',
    title: 'Ellipsis safety on long labels',
    description:
      'Long labels truncate with an ellipsis instead of overflowing the button.',
    expectedBehavior:
      'The long label is clipped with an ellipsis inside a 10rem box.',
    controls: [
      choice(
        'label',
        'Label',
        'A very long toggle label that cannot fit in the box',
        ['A very long toggle label that cannot fit in the box', 'Short'],
      ),
    ],
    render(target, { label: value }) {
      const doc = target.ownerDocument;
      target.style.inlineSize = '10rem';
      const btn = toggleButton(doc, '', [['label', String(value)]]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['label', 'A very long toggle label that cannot fit in the box'],
    ]),
);
