import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F05',
    title: 'Cut, copy and drag',
    description: 'Copying the whole code can be disabled for PINs.',
    expectedBehavior: 'Copying the whole code can be disabled for PINs.',
    controls: [check('allowCopy', 'Allow copy', true)],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['allow-copy', values.allowCopy ? 'true' : 'false'],
        ['value', '1234'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['allow-copy', 'false']]),
);
