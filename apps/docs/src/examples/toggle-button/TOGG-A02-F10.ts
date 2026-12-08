import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F10',
    title: 'Pressed visual indicator style',
    description:
      'indicator shows a check or dot while pressed, in addition to colour.',
    expectedBehavior: 'Press the button to reveal the indicator.',
    controls: [
      choice('indicator', 'Indicator', 'check', ['none', 'check', 'dot']),
    ],
    render(target, { indicator: value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [
        ['label', 'Wi-Fi'],
        ['indicator', String(value)],
      ]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['label', 'Wi-Fi'],
      ['indicator', 'check'],
    ]),
);
