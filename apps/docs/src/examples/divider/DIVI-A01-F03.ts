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
    featureId: 'DIVI-A01-F03',
    title: 'Line styles',
    description: 'Choose solid, dashed, dotted or double lines.',
    expectedBehavior:
      'The line style changes while colour and thickness stay the same.',
    controls: [
      choice('lineStyle', 'Line style', 'dashed', [
        'solid',
        'dashed',
        'dotted',
        'double',
      ]),
    ],
    render(target, { lineStyle }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['line-style', String(lineStyle)]]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['line-style', 'dashed']]),
);
