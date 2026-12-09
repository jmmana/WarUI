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

const variants = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
  'elevated',
  'gradient',
];

export default buttonExample(
  {
    featureId: 'BUTT-A01-F08',
    title: 'Built-in semantic intents',
    description:
      'Seven coherent semantic intent families (primary, secondary, neutral, success, warning, danger, info) across variants and themes.',
    expectedBehavior:
      'All seven intents render their semantic palette with >=4.5:1 label contrast in both light and dark themes.',
    controls: [
      choice('variant', 'Variant', 'solid', variants),
      choice('theme', 'Theme', 'light', ['light', 'dark']),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, { variant, theme, size }) {
      const doc = target.ownerDocument;
      const scope = doc.createElement('div');
      scope.dataset.warTheme = String(theme);
      scope.style.display = 'flex';
      scope.style.flexWrap = 'wrap';
      scope.style.gap = 'var(--war-space-sm)';
      scope.style.padding = 'var(--war-space-md)';
      scope.style.borderRadius = 'var(--war-radius-md)';
      scope.style.background = 'var(--war-color-surface)';
      for (const intent of intents) {
        scope.append(
          button(doc, intent, [
            ['variant', String(variant)],
            ['intent', intent],
            ['size', String(size)],
          ]),
        );
      }
      target.append(scope);
    },
  },
  (frame) =>
    intents
      .map((intent) => buttonSource(frame, intent, [['intent', intent]]))
      .join('\n'),
);
