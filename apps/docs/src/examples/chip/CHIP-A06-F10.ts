import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
  slotted,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A06-F10',
    title: 'Custom templates and slots',
    description:
      'Named slots replace the label (slot="label"), the secondary line, the trailing content, the icon and the avatar with your own markup. The defaults stay when a slot is empty, and behaviour does not change.',
    expectedBehavior:
      'Turning the custom label on replaces the default text; turning it off restores the label.',
    controls: [
      check('customLabel', 'Custom label', true),
      check('secondary', 'Secondary line', true),
    ],
    render(target, { customLabel, secondary }) {
      const doc = target.ownerDocument;
      const element = chip(doc, '', [
        ['label', 'Default label'],
        ['variant', 'filter'],
      ]);
      if (customLabel) element.append(slotted(doc, 'label', 'Custom label'));
      if (secondary) element.append(slotted(doc, 'secondary', 'Second line'));
      target.append(row(doc, element));
    },
  },
  (frame) =>
    chipSource(
      frame,
      '<span slot="label">Custom label</span><span slot="secondary">Second line</span>',
      [['label', 'Default label']],
    ),
);
