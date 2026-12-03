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
    featureId: 'DIVI-A02-F07',
    title: 'Section title divider',
    description: 'Render the label as a heading with a configurable level.',
    expectedBehavior: 'The label is exposed as a heading.',
    controls: [choice('heading', 'Level', '2', ['1', '2', '3', '4', '5', '6'])],
    render(target, { heading }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Section'],
        ['heading', String(heading)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Section'],
      ['heading', '2'],
    ]),
);
