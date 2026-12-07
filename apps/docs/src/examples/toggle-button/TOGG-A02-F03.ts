import {
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A02-F03',
    title: 'State-aware pressed and unpressed icons',
    description:
      'icon is shared by both states; pressed-icon and unpressed-icon swap automatically on toggle.',
    expectedBehavior: 'Click to swap the unpressed and pressed icons.',
    controls: [
      choice('pressed-icon', 'Pressed icon', '\u2605', [
        '\u2605',
        '\ud83d\udd12',
        '\u25cf',
      ]),
    ],
    render(target, { 'pressed-icon': value }) {
      const doc = target.ownerDocument;
      const btn = toggleButton(doc, '', [
        ['unpressed-icon', '\u2606'],
        ['label', 'Favourite'],
        ['pressed-icon', String(value)],
      ]);
      target.append(btn);
    },
  },
  (frame) =>
    toggleButtonSource(frame, '', [
      ['unpressed-icon', '\u2606'],
      ['label', 'Favourite'],
      ['pressed-icon', '\u2605'],
    ]),
);
