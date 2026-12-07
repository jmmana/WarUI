import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const variants = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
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
    featureId: 'BUTT-A01-F09',
    title: 'Variant x Intent matrix',
    description:
      'All 7 variants crossed with all 7 built-in intents (49 combinations) using the orthogonal token model.',
    expectedBehavior:
      'Every cell renders with complete tokens and reflects forced interaction states and inverse mode uniformly.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark']),
      choice('state', 'Forced state', 'rest', [
        'rest',
        'hover',
        'active',
        'focus',
        'disabled',
      ]),
      check('inverse', 'Inverse', false),
    ],
    render(target, { theme, state, inverse }) {
      const doc = target.ownerDocument;
      const grid = doc.createElement('div');
      grid.dataset.warTheme = String(theme);
      grid.style.display = 'grid';
      grid.style.gridTemplateColumns = 'repeat(7, minmax(0, auto))';
      grid.style.gap = 'var(--war-space-xs)';
      grid.style.padding = 'var(--war-space-md)';
      grid.style.borderRadius = 'var(--war-radius-md)';
      grid.style.background = inverse
        ? 'var(--war-color-on-surface)'
        : 'var(--war-color-surface)';

      for (const variant of variants) {
        for (const intent of intents) {
          const attrs: [string, string | true][] = [
            ['variant', variant],
            ['intent', intent],
            ['forced-state', String(state)],
            ['label', `${variant} ${intent}`],
          ];
          if (inverse) attrs.push(['inverse', true]);
          grid.append(button(doc, `${variant}`, attrs));
        }
      }
      target.append(grid);
    },
  },
  (frame) =>
    buttonSource(frame, 'Approve', [
      ['variant', 'outlined'],
      ['intent', 'success'],
    ]),
);
