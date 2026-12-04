import {
  frame as box,
  num,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F05',
    title: 'Responsive justify distribution across breakpoints',
    description:
      'responsive-justify changes the main-axis distribution per breakpoint and falls back to the nearest smaller key.',
    expectedBehavior:
      'Items are centred on narrow widths and spread with between from md up.',
    controls: [num('width', 'Width (px)', 500, 320, 900)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'sm'],
          ['responsive-basis', 'container'],
          ['responsive-justify', 'base:center md:between'],
        ],
        3,
        ['Alpha', 'Beta', 'Gamma'],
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
      ['responsive-justify', 'base:center md:between'],
    ]),
);
