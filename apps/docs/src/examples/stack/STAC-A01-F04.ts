import {
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F04',
    title: 'Responsive direction and gap adaptation',
    description:
      'responsive-axis and responsive-gap take values per breakpoint (base, sm, md, lg, xl) with fallback to the nearest smaller key.',
    expectedBehavior: 'Axis and gap adapt to the simulated viewport width.',
    controls: [
      choice('viewport-width', 'Viewport width (px)', '360', [
        '360',
        '640',
        '1024',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [
        ['responsive-axis', 'base:column md:row'],
        ['responsive-gap', 'base:sm lg:xl'],
      ]);
      apply(element, values, ['viewport-width']);
      target.append(element);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['responsive-axis', 'base:column md:row'],
      ['responsive-gap', 'base:sm lg:xl'],
    ]),
);
