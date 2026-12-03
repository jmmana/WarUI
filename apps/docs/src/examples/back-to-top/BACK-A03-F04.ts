import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F04',
    title: 'Size variants',
    description: 'Five sizes and four shapes with touch-friendly hit areas.',
    expectedBehavior:
      'The button grows or shrinks; its clickable area never drops below a comfortable touch target.',
    controls: [
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
      choice('shape', 'Shape', 'circle', [
        'circle',
        'rounded',
        'square',
        'pill',
      ]),
    ],
    render(target, { size, shape }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['size', String(size)],
        ['shape', String(shape)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['size', 'lg'],
      ['shape', 'pill'],
    ]),
);
