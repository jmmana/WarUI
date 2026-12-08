import {
  buttonGroupExample,
  check,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Left', [['value', 'left']]],
  ['Center', [['value', 'center']]],
  ['Right', [['value', 'right']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F01',
    title: 'Role and accessible name',
    description:
      'Gives the group a meaningful role, an accessible name from label or aria-label, and a linked summary description.',
    expectedBehavior:
      'Toggling the label updates the computed accessible name and linked description readout.',
    controls: [
      check('showLabel', 'Label', true),
      check('hideLabel', 'Visually hide label', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const showLabel = values.showLabel !== false;
      const group = richGroup(doc, buttons, [
        ['mode', 'single'],
        ['value', 'left'],
        ['text-alternative', 'sr-only'],
        ...(showLabel
          ? [['label', 'Paragraph alignment'] as const]
          : [['aria-label', 'Paragraph alignment (aria-label)'] as const]),
        ...when('hide-label', values.hideLabel === true),
      ]);
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      const refresh = (): void => {
        const g = group as unknown as {
          accessibleName?: string;
          describe?: () => string;
        };
        out.textContent = `Name: ${g.accessibleName ?? ''} | Description: ${g.describe?.() ?? ''}`;
      };
      group.addEventListener('war-change', refresh);
      void (group as unknown as { updateComplete: Promise<unknown> }).updateComplete.then(refresh);
      target.append(group, out);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Paragraph alignment'],
      ['mode', 'single'],
      ['value', 'left'],
      ['text-alternative', 'sr-only'],
    ]),
);
