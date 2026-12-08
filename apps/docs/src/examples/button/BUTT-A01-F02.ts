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
    featureId: 'BUTT-A01-F02',
    title: 'Tonal / soft variant',
    description:
      'Medium-emphasis tonal variant with a tinted container surface and intent-colored label.',
    expectedBehavior:
      'The tonal button shows a soft tinted background beside the solid button and stays legible in both light and dark themes.',
    controls: [
      choice('variant', 'Variant', 'tonal', ['solid', 'tonal']),
      choice('intent', 'Intent', 'primary', intents),
      choice('theme', 'Theme', 'light', ['light', 'dark']),
    ],
    render(target, { variant, intent, theme }) {
      const doc = target.ownerDocument;
      const scope = doc.createElement('div');
      scope.dataset.warTheme = String(theme);
      scope.style.display = 'flex';
      scope.style.gap = 'var(--war-space-sm)';
      scope.style.padding = 'var(--war-space-md)';
      scope.style.borderRadius = 'var(--war-radius-md)';
      scope.style.background = 'var(--war-color-surface)';
      scope.append(
        button(doc, 'Create report', [
          ['variant', 'solid'],
          ['intent', String(intent)],
        ]),
        button(doc, 'Filter', [
          ['variant', String(variant)],
          ['intent', String(intent)],
        ]),
      );
      target.append(scope);
    },
  },
  (frame) =>
    [
      buttonSource(frame, 'Create report', [
        ['variant', 'solid'],
        ['intent', 'primary'],
      ]),
      buttonSource(frame, 'Filter', [
        ['variant', 'tonal'],
        ['intent', 'primary'],
      ]),
    ].join('\n'),
);
