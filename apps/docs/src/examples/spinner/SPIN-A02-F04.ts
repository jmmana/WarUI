import {
  attrs,
  card,
  choice,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F04',
    title: 'Semantic colour variants',
    description:
      'Provides `primary`, `neutral`, `success`, `warning`, `danger` and `inverse` variants that follow the active theme and update the track colour to match.',
    expectedBehavior:
      'Both the moving arc and its track update with the selected variant while keeping the same status semantics.',
    controls: [
      choice('variant', 'Variant', 'primary', [
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
        'inverse',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = spinner(doc, [
        ['size', 'lg'],
        ['label', 'Saving changes'],
        ['label-position', 'bottom'],
        ...attrs(values, { variant: 'variant' }),
      ]);
      const box = card(doc, el);
      if (values.variant === 'inverse') {
        box.style.background = 'var(--war-color-on-surface)';
        el.style.setProperty('--war-spinner-label-color', 'var(--war-color-surface)');
      }
      target.append(box);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['variant', 'danger'],
      ['label', 'Deleting item'],
    ]),
);
