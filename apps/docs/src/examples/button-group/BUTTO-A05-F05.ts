import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Day', [['value', 'day']]],
  ['Week', [['value', 'week']]],
  ['Month', [['value', 'month']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F05',
    title: 'Data as text alternative',
    description:
      'Exposes all buttons and the current selection as readable text via describe() and text-alternative.',
    expectedBehavior:
      'Switching visibility shows, screen-reader hides, or omits the text alternative.',
    controls: [
      choice('textAlternative', 'Visibility', 'visible', [
        'visible',
        'sr-only',
        'hidden',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const mode = String(values.textAlternative ?? 'visible');
      const group = richGroup(doc, buttons, [
        ['label', 'Calendar view'],
        ['mode', 'single'],
        ['value', 'week'],
        ['text-alternative', mode],
      ]);
      const listOut = doc.createElement('output');
      listOut.style.display = 'block';
      listOut.style.marginBlockStart = '0.5rem';
      const refresh = (): void => {
        const g = group as unknown as {
          describe?: (format?: 'summary' | 'list') => string;
        };
        listOut.textContent = `Structured list: ${g.describe?.('list') ?? ''}`;
      };
      group.addEventListener('war-change', refresh);
      void (
        group as unknown as { updateComplete: Promise<unknown> }
      ).updateComplete.then(refresh);
      target.append(group, listOut);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Calendar view'],
      ['mode', 'single'],
      ['value', 'week'],
      ['text-alternative', 'visible'],
    ]),
);
