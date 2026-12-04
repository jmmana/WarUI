import {
  frame as box,
  num,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F02',
    title: 'Responsive wrap across screen and container sizes',
    description:
      'responsive-wrap turns wrapping on or off per breakpoint and falls back to the nearest smaller key.',
    expectedBehavior:
      'Items wrap on narrow widths and stay on a single row above the lg threshold.',
    controls: [num('width', 'Container width (px)', 400, 280, 840)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'sm'],
          ['responsive-basis', 'container'],
          ['breakpoints', 'lg:760'],
          ['responsive-wrap', 'base:true lg:false'],
        ],
        6,
        ['Home', 'Products', 'Pricing', 'Docs', 'Blog', 'Contact'],
      );
      target.append(
        box(
          doc,
          `inline-size:${Number(values['width'])}px;max-inline-size:100%;padding:0.5rem`,
          element,
        ),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['responsive-basis', 'container'],
      ['responsive-wrap', 'base:true lg:false'],
    ]),
);
