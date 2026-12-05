import {
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F03',
    title: 'Auto-grow with a limit',
    description:
      'Grows automatically as lines are added up to max-rows, then scrolls internally, and shrinks when text is deleted.',
    expectedBehavior:
      'Adding lines grows the box smoothly up to the max-rows limit, then enables vertical scrolling.',
    controls: [
      { name: 'maxRows', label: 'Max rows', type: 'number', default: 6, min: 2, max: 12 },
    ],
    render(target, { maxRows }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Chat message'],
        ['auto-grow', true],
        ['rows', '2'],
        ['max-rows', String(maxRows)],
        ['placeholder', 'Type multiple lines to watch it grow...'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Chat message'],
      ['auto-grow', true],
      ['rows', '2'],
      ['max-rows', '6'],
    ]),
);
