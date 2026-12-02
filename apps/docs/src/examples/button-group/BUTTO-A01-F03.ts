import {
  buttonGroup,
  buttonGroupExample,
  check,
  choice,
  groupButton,
  groupOf,
  groupSource,
  when,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A01-F03',
    title: 'Spacing and attached modes',
    description:
      'A group is attached, or spaced by a gap token.',
    expectedBehavior:
      'Detaching the buttons spaces them by the chosen gap; "none" removes the space.',
    controls: [
      check('attached', 'Attached', false),
      choice('gap', 'Gap', 'sm', ['none', 'xs', 'sm', 'md', 'lg']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        groupOf(doc, ['Day', 'Week', 'Month'], [
          ['label', 'Calendar view'],
          ['attached', String(values.attached)],
          ['gap', String(values.gap)],
        ]),
      );
    },
  },
  (frame) => groupSource(frame, ['Day', 'Week', 'Month'], [['label', 'Calendar view'], ['attached', 'false'], ['gap', 'sm']]),
);
