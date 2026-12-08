import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F03',
    title: 'Visual variants (variant)',
    description:
      'variant switches between outlined, filled, ghost and soft treatments.',
    expectedBehavior:
      'Each variant looks different and pressed differs from unpressed.',
    controls: [
      choice('variant', 'variant', 'outlined', [
        'outlined',
        'filled',
        'ghost',
        'soft',
      ]),
      choice('theme', 'theme', 'light', ['light', 'dark']),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      for (const on of [false, true]) {
        const t = toggleButton(doc, on ? 'Pressed' : 'Unpressed', [
          ['variant', String(v.variant)],
          ['theme', String(v.theme)],
        ]);
        t.setAttribute('pressed', String(on));
        target.append(t);
      }
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['variant', 'soft']]),
);
