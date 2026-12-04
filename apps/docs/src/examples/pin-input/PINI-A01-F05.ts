import {
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F05',
    title: 'Paste a full code',
    description:
      'Pasting distributes the code across the boxes and ignores extra characters.',
    expectedBehavior:
      'Pasting distributes the code across the boxes and ignores extra characters.',
    controls: [
      {
        name: 'length',
        label: 'Length',
        type: 'number',
        default: 6,
        min: 1,
        max: 12,
      },
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['length', String(values.length)],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['length', '6']]),
);
