import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const variants = [
  'ghost',
  'outlined',
  'tonal',
  'solid',
  'elevated',
  'gradient',
];

const intents = [
  'primary',
  'secondary',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
];

export default buttonExample(
  {
    featureId: 'BUTT-A01-F16',
    title: 'Pressed / selected toggle visuals',
    description:
      'Standalone toggle buttons expose aria-pressed and a non-color indicator across all variants.',
    expectedBehavior:
      'Pressed toggles display a selected treatment and non-color indicator that remains distinct in grayscale preview.',
    controls: [
      choice('variant', 'Variant', 'ghost', variants),
      choice('intent', 'Intent', 'primary', intents),
      check('grayscale', 'Grayscale preview', false),
    ],
    render(target, { variant, intent, grayscale }) {
      const doc = target.ownerDocument;
      const toolbar = doc.createElement('div');
      toolbar.style.display = 'flex';
      toolbar.style.gap = 'var(--war-space-xs)';
      if (grayscale) toolbar.style.filter = 'grayscale(1)';

      for (const [label, init] of [
        ['Bold', 'true'],
        ['Italic', 'false'],
        ['Underline', 'false'],
      ] as const) {
        toolbar.append(
          button(doc, label, [
            ['variant', String(variant)],
            ['intent', String(intent)],
            ['pressed', init],
          ]),
        );
      }
      target.append(toolbar);
    },
  },
  (frame) =>
    [
      buttonSource(frame, 'Bold', [
        ['variant', 'ghost'],
        ['pressed', 'true'],
      ]),
      buttonSource(frame, 'Italic', [
        ['variant', 'ghost'],
        ['pressed', 'false'],
      ]),
    ].join('\n'),
);
