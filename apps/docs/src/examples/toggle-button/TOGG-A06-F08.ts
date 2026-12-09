import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F08',
    title: 'Colour presets (color)',
    description:
      'color selects default, primary, success, warning or danger for the pressed state.',
    expectedBehavior:
      'Pressed buttons adopt the preset with readable contrast.',
    controls: [
      choice('color', 'color', 'success', [
        'default',
        'primary',
        'success',
        'warning',
        'danger',
      ]),
      choice('theme', 'theme', 'light', ['light', 'dark']),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      for (const on of [false, true]) {
        const t = toggleButton(doc, on ? 'Pressed' : 'Unpressed', [
          ['color', String(v.color)],
          ['theme', String(v.theme)],
        ]);
        t.setAttribute('pressed', String(on));
        target.append(t);
      }
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['color', 'success']]),
);
