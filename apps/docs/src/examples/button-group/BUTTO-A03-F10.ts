import {
  buttonGroupExample,
  check,
  choice,
  logEvents,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Short'],
  ['A rather long label that does not fit'],
  ['Third'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F10',
    title: 'Rich content slots',
    description:
      'Buttons hold icons and custom markup in their slots; the group controls overflow and keeps the layout stable.',
    expectedBehavior:
      'With ellipsis the long label is cut; with wrap it flows onto two lines.',
    controls: [
      choice('overflow', 'Long content', 'ellipsis', [
        'none',
        'ellipsis',
        'wrap',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Content'],
        ['label-overflow', String(values.overflow ?? 'ellipsis')],
        ['block', true],
      ]);
      target.append(group);
      target.style.maxInlineSize = '22rem';
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Content'],
      ['label-overflow', 'ellipsis'],
      ['block', true],
    ]),
);
