import {
  frame as box,
  num,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F09',
    title: 'Custom breakpoint threshold configuration',
    description:
      'breakpoints sets custom pixel thresholds such as md:600; missing keys keep their defaults and thresholds are normalised to ascend.',
    expectedBehavior: 'The stack switches axis at the configured md threshold.',
    controls: [
      num('md', 'md threshold (px)', 600, 480, 900),
      num('width', 'Live width (px)', 650, 320, 1000),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['responsive-basis', 'container'],
          ['responsive-axis', 'base:column md:row'],
          ['responsive-gap', 'base:xs md:lg'],
          ['breakpoints', `md:${Number(values['md'])}`],
        ],
        3,
      );
      const out = readout(doc);
      target.append(
        box(
          doc,
          `inline-size:${Number(values['width'])}px;max-inline-size:100%;padding:0.5rem`,
          element,
        ),
        out,
      );
      void element.updateComplete.then(() => {
        out.textContent = `md=${element.getBreakpoints().md}px axis=${element.getAxis()}`;
      });
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['responsive-basis', 'container'],
      ['responsive-axis', 'base:column md:row'],
      ['breakpoints', 'md:600'],
    ]),
);
