import {
  buttonGroupExample,
  check,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Bold', [['value', 'bold']]],
  ['Italic', [['value', 'italic']]],
  ['Underline', [['value', 'underline']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'Enabling pseudo-locale accents and lengthens visible labels and built-in strings inside brackets while keeping screen-reader accessible names clean.',
    expectedBehavior:
      'Toggle pseudo-locale on to inspect expanded button labels and spot clipping or overflow early.',
    controls: [check('pseudo', 'Pseudo-locale', true)],
    render(target, { pseudo }) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Formatting'],
        ['mode', 'single'],
        ['default-value', 'bold'],
        ['clearable', true],
        ...when('pseudo-locale', pseudo === true),
      ]);
      target.append(group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Formatting'],
      ['mode', 'single'],
      ['default-value', 'bold'],
      ['clearable', true],
      ['pseudo-locale', true],
    ]),
);
