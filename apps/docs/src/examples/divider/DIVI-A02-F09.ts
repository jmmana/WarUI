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
    featureId: 'DIVI-A02-F09',
    title: 'Counted label',
    description:
      'Show a count in the label, announced politely when it changes.',
    expectedBehavior: 'The count is formatted for the locale.',
    controls: [
      {
        name: 'count',
        label: 'Count',
        type: 'number',
        default: 3,
        min: 0,
        max: 100000,
      },
    ],
    render(target, { count }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'new messages'],
        ['count', String(count)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'new messages'],
      ['count', '3'],
    ]),
);
