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
    featureId: 'BUTTO-A01-F12',
    title: 'Dropdown segment at the end',
    description:
      'A dropdown arrow button at the end opens extra actions given in the menu slot.',
    expectedBehavior:
      'The arrow opens the menu; arrow keys move between entries, Escape closes it and returns focus to the arrow.',
    controls: [
      check('attached', 'Attached', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = groupOf(doc, ['Save'], [
        ['label', 'Save options'],
        ['attached', String(values.attached)],
      ]);
      for (const text of ['Save as…', 'Export…']) {
        const item = doc.createElement('button');
        item.slot = 'menu';
        item.setAttribute('role', 'menuitem');
        item.type = 'button';
        item.textContent = text;
        group.append(item);
      }
      target.append(group);
    },
  },
  (frame) => groupSource(frame, ['Save'], [['label', 'Save options']]),
);
