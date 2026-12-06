import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Inbox', [['badge', '12']]],
  ['Queued', [['badge', '48']]],
  ['Archive', [['badge', '104']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F09',
    title: 'Typography and number styling',
    description:
      'Controls font family, weights, rem font scaling and tabular figures so labels and counts never overlap graphics.',
    expectedBehavior:
      'Changing font family or scale updates text and badges cleanly while preserving alignment.',
    controls: [
      choice('font', 'Font family', 'system-ui, sans-serif', [
        'system-ui, sans-serif',
        'Georgia, serif',
        'ui-monospace, monospace',
      ]),
      choice('scale', 'Font scale', '1', ['0.85', '1', '1.25', '1.5']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Queues (104 total)'],
        ['font-scale', String(values.scale ?? '1')],
      ]);
      (group as unknown as { tokens?: Record<string, string> }).tokens = {
        '--war-button-group-font-family': String(
          values.font ?? 'system-ui, sans-serif',
        ),
      };
      target.append(group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Queues (104 total)'],
      ['font-scale', '1.25'],
    ]),
);
