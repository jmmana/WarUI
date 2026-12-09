import {
  button,
  buttonExample,
  buttonSource,
  check,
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
    featureId: 'BUTT-A01-F04',
    title: 'Ghost / text variant',
    description:
      'Lowest-emphasis button with no rest background or border, revealing a subtle state layer on hover.',
    expectedBehavior:
      'Only the intent-colored label is visible at rest while keeping a >=24x24px clickable hit area.',
    controls: [
      choice('intent', 'Intent', 'primary', intents),
      check('dense', 'Dense layout', false),
      check('hitArea', 'Show hit-area outline', false),
    ],
    render(target, { intent, dense, hitArea }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-xs)';
      row.style.padding = 'var(--war-space-sm)';
      row.style.border = '1px solid var(--war-color-border-subtle)';
      row.style.borderRadius = 'var(--war-radius-md)';
      if (dense) row.dataset.warDensity = 'compact';
      for (const label of ['Edit', 'Duplicate', 'Archive']) {
        const el = button(doc, label, [
          ['variant', 'ghost'],
          ['intent', String(intent)],
        ]);
        if (hitArea) el.style.outline = '1px dashed var(--war-color-border)';
        row.append(el);
      }
      target.append(row);
    },
  },
  (frame) =>
    buttonSource(frame, 'Edit', [
      ['variant', 'ghost'],
      ['intent', 'primary'],
    ]),
);
