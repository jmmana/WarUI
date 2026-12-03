import {
  check,
  chipGroup,
  chipsOf,
  groupExample,
  groupWithChipsSource,
} from '../../lib/chip-example.js';

const labels = ['Design', 'Engineering', 'Research'];

export default groupExample(
  {
    featureId: 'CHIP-A03-F08',
    title: 'Group label and legend',
    description:
      'The label attribute adds a visible label that names the group for screen readers. label-hidden hides it visually but keeps it as the accessible name; long text wraps.',
    expectedBehavior:
      'Typing changes the label; hiding it removes the text from view but not from the accessibility tree.',
    controls: [
      {
        name: 'label',
        label: 'Label',
        type: 'text',
        default: 'Departments',
      },
      check('hidden', 'Hide label visually'),
    ],
    render(target, { label, hidden }) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [['label', String(label)]]);
      if (hidden) group.setAttribute('label-hidden', '');
      group.append(...chipsOf(doc, labels));
      target.append(group);
    },
  },
  (frame) => groupWithChipsSource(frame, labels, [['label', 'Departments']]),
);
