import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

const variants = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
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
    featureId: 'BUTT-A01-F20',
    title: 'Light / dark theme adaptation',
    description:
      'Automatically adapts every variant and intent across light, dark, and live system color-scheme preferences.',
    expectedBehavior:
      'Switching colorScheme updates all buttons and elevated surface tints smoothly with no layout shift.',
    controls: [
      choice('colorScheme', 'Color scheme', 'light', [
        'light',
        'dark',
        'system',
      ]),
    ],
    render(target, { colorScheme }) {
      const doc = target.ownerDocument;
      const stage = doc.createElement('div');
      if (colorScheme === 'light' || colorScheme === 'dark') {
        stage.dataset.warTheme = String(colorScheme);
      }
      stage.style.display = 'flex';
      stage.style.flexWrap = 'wrap';
      stage.style.gap = 'var(--war-space-xs)';
      stage.style.padding = 'var(--war-space-md)';
      stage.style.borderRadius = 'var(--war-radius-md)';
      stage.style.background = 'var(--war-color-surface)';

      for (const variant of variants) {
        for (const intent of intents.slice(0, 4)) {
          stage.append(
            button(doc, `${variant} ${intent}`, [
              ['variant', variant],
              ['intent', intent],
              ['color-scheme', String(colorScheme)],
            ]),
          );
        }
      }
      target.append(stage);
    },
  },
  (frame) =>
    buttonSource(frame, 'Adaptive action', [['color-scheme', 'system']]),
);
