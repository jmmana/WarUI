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
    featureId: 'PINI-A04-F08',
    title: 'Sizes, shapes and variants',
    description: 'Choose size, shape and boxes or one field.',
    expectedBehavior: 'Choose size, shape and boxes or one field.',
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      choice('shape', 'Shape', 'rounded', ['rounded', 'square', 'circle']),
      choice('variant', 'Variant', 'boxes', ['boxes', 'single']),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['size', String(values.size)],
        ['shape', String(values.shape)],
        ['variant', String(values.variant)],
        ['value', '123'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['size', 'lg'],
      ['shape', 'circle'],
    ]),
);
