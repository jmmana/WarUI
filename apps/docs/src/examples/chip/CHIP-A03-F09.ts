import {
  check,
  chipGroup,
  chip,
  groupExample,
  groupWithChipsSource,
} from '../../lib/chip-example.js';

const labels = ['Design', 'Engineering', 'Research'];

export default groupExample(
  {
    featureId: 'CHIP-A03-F09',
    title: 'Disabled and read-only',
    description:
      'Disabled chips leave the tab order and ignore input. Read-only chips stay focusable and readable but never select or remove. A reason is shown as a tooltip and read by screen readers; disabled or readonly on the group applies to every chip.',
    expectedBehavior:
      'Toggling disabled or readonly on the group blocks selection; the Research chip is always disabled with a reason.',
    controls: [
      check('disabled', 'Disabled group'),
      check('readonly', 'Read-only group'),
    ],
    render(target, { disabled, readonly }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Topics'],
        ['selection-mode', 'multiple'],
      ]);
      if (disabled) group.setAttribute('disabled', '');
      if (readonly) group.setAttribute('readonly', '');
      group.append(
        chip(doc, '', [['label', 'Design']]),
        chip(doc, '', [['label', 'Engineering']]),
        chip(doc, '', [
          ['label', 'Research'],
          ['disabled', true],
          ['reason', 'Requires approval'],
        ]),
      );
      target.append(group);
    },
  },
  (frame) =>
    groupWithChipsSource(frame, labels, [
      ['label', 'Topics'],
      ['selection-mode', 'multiple'],
      ['readonly', true],
    ]),
);
