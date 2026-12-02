import {
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F08',
    title: 'Separators and groups',
    description: 'Split the boxes into groups with a separator.',
    expectedBehavior: 'Split the boxes into groups with a separator.',
    controls: [
      choice('groups', 'Groups', '3-3', ['3-3', '2-2-2', '4-2', 'none']),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] =
        values.groups === 'none'
          ? []
          : [
              ['groups', String(values.groups)],
              ['separator', '-'],
            ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['groups', '3-3'],
      ['separator', '-'],
    ]),
);
