import {
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A03-F09',
    title: 'Divider styling inside framed stacks',
    description:
      'Dividers inside a surface and bordered stack stay inside its padding and never touch the outer border.',
    expectedBehavior:
      'Dividers sit cleanly inside the framed surface for every padding and inset.',
    controls: [
      choice('padding', 'Padding', 'md', ['sm', 'md', 'lg']),
      choice('divider-inset', 'Divider inset', 'none', [
        'none',
        'inset',
        'middle',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(
        doc,
        [
          ['surface', true],
          ['bordered', true],
          ['divider', true],
          ['rounded', 'md'],
        ],
        4,
      );
      apply(el, values, ['padding', 'divider-inset']);
      target.append(el);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['surface', true],
      ['bordered', true],
      ['divider', true],
      ['padding', 'md'],
    ]),
);
