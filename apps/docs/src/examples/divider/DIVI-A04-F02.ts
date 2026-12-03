import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A04-F02',
    title: 'Print and export behaviour',
    description: 'Hide or blacken the line when printing.',
    expectedBehavior: 'Print preview applies the chosen mode.',
    controls: [
      choice('printMode', 'Print mode', 'auto', ['auto', 'hide', 'black']),
    ],
    render(target, { printMode }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Print'],
        ['print-mode', String(printMode)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Print'],
      ['print-mode', 'hide'],
    ]),
);
