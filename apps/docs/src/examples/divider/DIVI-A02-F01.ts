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
    featureId: 'DIVI-A02-F01',
    title: 'Text label',
    description: 'Show text on the line at the start, centre or end.',
    expectedBehavior: 'The label sits on the line and truncates safely.',
    controls: [
      choice('labelPosition', 'Position', 'center', ['start', 'center', 'end']),
    ],
    render(target, { labelPosition }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Or'],
        ['label-position', String(labelPosition)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Or'],
      ['label-position', 'center'],
    ]),
);
