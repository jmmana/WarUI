import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
} from '../../lib/button-group-example.js';

const items = [
  ['Day', 'day'],
  ['Week', 'week'],
  ['Month', 'month'],
] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F01',
    title: 'Design tokens',
    description:
      'Every visual detail reads documented --war-button-group-* tokens with base defaults and cascades without extra specificity.',
    expectedBehavior:
      'Changing token values updates radius, spacing and selected colours live.',
    controls: [
      choice('radius', 'Radius', '0.5rem', ['0px', '0.25rem', '0.5rem', '999px']),
      choice('gap', 'Gap', '0.5rem', ['0px', '0.25rem', '0.5rem', '1rem']),
      choice('selected', 'Selected fill', 'var(--war-color-primary)', [
        'var(--war-color-primary)',
        'var(--war-color-success)',
        'var(--war-color-info)',
        'var(--war-color-danger)',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Period'],
        ['mode', 'single'],
        ['value', 'week'],
        ['attached', 'false'],
      ]);
      (group as unknown as { tokens?: Record<string, string> }).tokens = {
        '--war-button-group-radius': String(values.radius ?? '0.5rem'),
        '--war-button-group-gap': String(values.gap ?? '0.5rem'),
        '--war-button-group-selected-background': String(
          values.selected ?? 'var(--war-color-primary)',
        ),
      };
      target.append(group);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Period'],
      ['mode', 'single'],
      ['value', 'week'],
      ['attached', 'false'],
    ]),
);
