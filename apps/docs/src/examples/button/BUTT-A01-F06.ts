import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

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
    featureId: 'BUTT-A01-F06',
    title: 'Elevated variant',
    description:
      'Surface-colored button with tactile shadow levels (0-3) that rise on hover and lower on press.',
    expectedBehavior:
      'Shadow depth tracks the elevation level, and dark theme adds a lighter surface tint for separation.',
    controls: [
      {
        name: 'elevation',
        label: 'Elevation level',
        type: 'number',
        default: 1,
        min: 0,
        max: 3,
      },
      choice('intent', 'Intent', 'primary', intents),
      choice('theme', 'Theme', 'light', ['light', 'dark']),
    ],
    render(target, { elevation, intent, theme }) {
      const doc = target.ownerDocument;
      const backdrop = doc.createElement('div');
      backdrop.dataset.warTheme = String(theme);
      backdrop.style.padding = 'var(--war-space-lg)';
      backdrop.style.borderRadius = 'var(--war-radius-md)';
      backdrop.style.background =
        'repeating-linear-gradient(135deg, var(--war-color-surface), var(--war-color-surface) 10px, var(--war-color-neutral-container) 10px, var(--war-color-neutral-container) 20px)';
      backdrop.append(
        button(doc, 'Recenter', [
          ['variant', 'elevated'],
          ['elevation', String(elevation)],
          ['intent', String(intent)],
        ]),
      );
      target.append(backdrop);
    },
  },
  (frame) =>
    buttonSource(frame, 'Recenter', [
      ['variant', 'elevated'],
      ['elevation', '2'],
    ]),
);
