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
    featureId: 'BUTTO-A01-F05',
    title: 'Sizes and variants shared by the group',
    description:
      'Set size, variant, tone and appearance once on the group; a button can still override them.',
    expectedBehavior:
      'Changing a group value restyles every button except the one that sets its own value.',
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      choice('variant', 'Variant', 'primary', [
        'primary',
        'secondary',
        'tertiary',
        'danger',
        'ghost',
      ]),
      choice('appearance', 'Appearance', 'filled', [
        'filled',
        'outlined',
        'soft',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = groupOf(
        doc,
        ['Day', 'Week'],
        [
          ['label', 'Calendar view'],
          ['size', String(values.size)],
          ['variant', String(values.variant)],
          ['appearance', String(values.appearance)],
        ],
      );
      group.append(groupButton(doc, 'Month (own size)', [['size', 'lg']]));
      target.append(group);
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['Day', 'Week', 'Month'],
      [
        ['label', 'Calendar view'],
        ['size', 'md'],
        ['variant', 'primary'],
        ['appearance', 'filled'],
      ],
    ),
);
