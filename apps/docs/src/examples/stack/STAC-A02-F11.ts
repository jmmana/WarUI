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
    featureId: 'STAC-A02-F11',
    title: 'Responsive alignment across breakpoints',
    description:
      'responsive-align picks the cross-axis alignment per breakpoint and falls back to the nearest smaller key.',
    expectedBehavior:
      'Cross-axis alignment adapts as the simulated viewport width crosses each breakpoint.',
    controls: [
      choice('viewport-width', 'Viewport width', '360', ['360', '768', '1200']),
      choice('responsive-align', 'Preset', 'base:stretch md:center', [
        'base:stretch md:center',
        'base:start lg:end',
        'base:center xl:start',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 3, [
        'Short',
        'A wider item',
        'Mid',
      ]);
      apply(element, values, ['viewport-width', 'responsive-align']);
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [['responsive-align', 'base:stretch md:center']]),
);
