import {
  apply,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A03-F02',
    title: 'Divider inset and full-bleed alignment',
    description:
      'divider-inset indents dividers: none runs edge to edge, inset indents the start side (mirrored in RTL), middle indents both sides.',
    expectedBehavior:
      'Dividers update their inset cleanly while the spacing around each item is preserved.',
    controls: [
      choice('divider-inset', 'Divider inset', 'none', [
        'none',
        'inset',
        'middle',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['divider', true],
          ['gap', 'md'],
        ],
        4,
      );
      apply(element, values, ['divider-inset']);
      target.append(box(doc, 'padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['divider', true],
      ['divider-inset', 'inset'],
    ]),
);
