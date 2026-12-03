import {
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F11',
    title: 'Prefilled and partial values',
    description: 'Start with a partial code; invalid values are ignored.',
    expectedBehavior: 'Start with a partial code; invalid values are ignored.',
    controls: [{ name: 'value', label: 'Value', type: 'text', default: '123' }],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['value', String(values.value)],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['value', '123']]),
);
