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
    featureId: 'BUTTO-A01-F10',
    title: 'Group label and caption',
    description:
      'A visible label names the group and a caption describes it.',
    expectedBehavior:
      'The label is the accessible name of the group; hiding it keeps the name for assistive technology.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Alignment' },
      check('hideLabel', 'Hide label visually', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = groupOf(doc, ['Left', 'Center', 'Right'], [
        ['label', String(values.label)],
        ...when('hide-label', values.hideLabel),
      ]);
      const caption = doc.createElement('span');
      caption.slot = 'caption';
      caption.textContent = 'Applies to the selected paragraph';
      group.append(caption);
      target.append(group);
    },
  },
  (frame) => groupSource(frame, ['Left', 'Center', 'Right'], [['label', 'Alignment']]),
);
