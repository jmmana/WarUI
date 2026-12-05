import {
  buttonGroupExample,
  check,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Save', [['tooltip', 'Default save tooltip']]],
  ['Share', [['tooltip', 'Default share tooltip']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F10',
    title: 'Custom templates and slots',
    description:
      'Named slots replace headers, tooltips and empty states with custom markup while keeping defaults when slots are empty.',
    expectedBehavior:
      'Toggling slots swaps between custom slotted markup and the built-in defaults.',
    controls: [
      check('customHeader', 'Custom header slot', true),
      check('customTooltip', 'Custom tooltip slot', true),
      check('showEmpty', 'Show empty slot', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const list = values.showEmpty === true ? [] : buttons;
      const group = richGroup(doc, list, [['label', 'Default actions']]);
      if (values.customHeader === true) {
        const header = doc.createElement('span');
        header.slot = 'header';
        header.textContent = '★ Custom slotted header';
        group.append(header);
      }
      if (values.customTooltip === true) {
        const tip = doc.createElement('span');
        tip.slot = 'tooltip';
        tip.textContent = 'Custom slotted tooltip (Esc closes)';
        group.append(tip);
      }
      if (values.showEmpty === true) {
        const empty = doc.createElement('span');
        empty.slot = 'empty';
        empty.textContent = 'No actions configured yet.';
        group.append(empty);
      }
      target.append(group);
    },
  },
  (frame) => richSource(frame, buttons, [['label', 'Default actions']]),
);
