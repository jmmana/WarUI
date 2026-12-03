import {
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F07',
    title: 'Single field mode',
    description:
      'One input styled as boxes behaves better with assistive technology and managers.',
    expectedBehavior:
      'One input styled as boxes behaves better with assistive technology and managers.',
    controls: [choice('variant', 'Variant', 'boxes', ['boxes', 'single'])],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['variant', String(values.variant)],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['variant', 'single']]),
);
