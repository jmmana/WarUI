import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F09',
    title: 'Rounded and capped ends',
    description: 'Round the line ends with the cap property.',
    expectedBehavior: 'Round caps show on thick lines.',
    controls: [
      choice('cap', 'Cap', 'round', ['butt', 'round']),
      choice('thickness', 'Thickness', 'thick', ['thin', 'medium', 'thick']),
    ],
    render(target, { cap, thickness }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['cap', String(cap)],
        ['thickness', String(thickness)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['cap', 'round'],
      ['thickness', 'thick'],
    ]),
);
