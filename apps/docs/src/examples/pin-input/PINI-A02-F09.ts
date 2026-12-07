import {
  check,
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A02-F09',
    title: 'Tab order behaviour',
    description: 'The group is one tab stop, or every box is one.',
    expectedBehavior: 'The group is one tab stop, or every box is one.',
    controls: [choice('tabMode', 'Tab mode', 'group', ['group', 'each'])],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['tab-mode', String(values.tabMode)],
        ['value', '12'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['tab-mode', 'each']]),
);
