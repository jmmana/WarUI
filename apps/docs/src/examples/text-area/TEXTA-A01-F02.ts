import {
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F02',
    title: 'Rows and minimum height',
    description:
      'Sets the visible number of rows and a minimum height floor, updating live without losing text.',
    expectedBehavior:
      'Adjusting rows or min-rows changes the visible box height while preserving the minimum floor.',
    controls: [
      { name: 'rows', label: 'Rows', type: 'number', default: 4, min: 1, max: 12 },
      { name: 'minRows', label: 'Min rows', type: 'number', default: 2, min: 1, max: 10 },
    ],
    render(target, { rows, minRows }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Comment'],
        ['rows', String(rows)],
        ['min-rows', String(minRows)],
        ['placeholder', 'Write a comment...'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Comment'],
      ['rows', '4'],
      ['min-rows', '2'],
    ]),
);
