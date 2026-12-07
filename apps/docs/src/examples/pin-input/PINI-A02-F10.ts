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
    featureId: 'PINI-A02-F10',
    title: 'Caret and selection style',
    description: 'Choose how the caret looks in the active box.',
    expectedBehavior: 'Choose how the caret looks in the active box.',
    controls: [
      choice('caretStyle', 'Caret style', 'line', [
        'line',
        'block',
        'underline',
        'hidden',
      ]),
    ],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['caret-style', String(values.caretStyle)],
        ['value', '12'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', [['caret-style', 'block']]),
);
