import {
  apply,
  block,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A06-F04',
    title: 'Stable parts',
    description:
      'The container, base, header, footer and divider parts can be styled from outside with ::part().',
    expectedBehavior:
      'Parts are exposed; an outer ::part(divider) rule can recolour the lines.',
    controls: [
      choice(
        'accent',
        'Divider colour (via --war-stac-divider-color)',
        'currentColor',
        ['currentColor', 'crimson', 'royalblue'],
      ),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['divider', ''],
          ['surface', ''],
        ],
        3,
      );
      element.style.setProperty(
        '--war-stac-divider-color',
        String(values.accent),
      );
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['divider', ''],
      ['surface', ''],
    ]),
);
