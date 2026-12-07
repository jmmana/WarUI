import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F02',
    title: 'Theme support (theme)',
    description:
      'theme auto follows [data-theme], .dark and prefers-color-scheme; light, dark and high-contrast force a theme per instance.',
    expectedBehavior: 'Pressed and unpressed buttons adapt in every theme.',
    controls: [
      choice('theme', 'theme', 'auto', [
        'auto',
        'light',
        'dark',
        'high-contrast',
      ]),
      check('pressed', 'Pressed', true),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      const t = toggleButton(doc, 'Bold', [['theme', String(v.theme)]]);
      t.setAttribute('pressed', String(Boolean(v.pressed)));
      target.append(t);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['theme', 'dark']]),
);
