import { chip, chipExample, chipSource, row } from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F01',
    title: 'Basic label chip',
    description:
      'A chip shows a short label. Long text is truncated and the full text is the tooltip.',
    expectedBehavior:
      'Typing text updates the chip; its width follows the content and long text ends in an ellipsis.',
    controls: [
      {
        name: 'label',
        label: 'Label',
        type: 'text',
        default: 'Design system',
      },
    ],
    render(target, { label }) {
      const doc = target.ownerDocument;
      target.append(row(doc, chip(doc, '', [['label', String(label)]])));
    },
  },
  (frame) => chipSource(frame, '', [['label', 'Design system']]),
);
