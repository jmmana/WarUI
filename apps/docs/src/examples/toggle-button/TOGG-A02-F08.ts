import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F08',
    title: 'Pill and square shape presets',
    description: 'shape picks rounded, pill or square corners.',
    expectedBehavior: 'Choosing a shape changes the corners.',
    controls: [choice('shape', 'Shape', 'pill', ['rounded', 'pill', 'square'])],
    render(target, { shape: value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [
        ['label', 'Tag'],
        ['shape', String(value)],
      ]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['label', 'Tag'],
      ['shape', 'pill'],
    ]),
);
