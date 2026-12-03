import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F12',
    title: 'Overwrite and insert modes',
    description:
      'Typing in a filled box either replaces it or inserts and shifts.',
    expectedBehavior:
      'Typing in a filled box either replaces it or inserts and shifts.',
    controls: [check('overwrite', 'Overwrite', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['overwrite', values.overwrite ? 'true' : 'false'],
        ['value', '1234'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['overwrite', 'false']]),
);
