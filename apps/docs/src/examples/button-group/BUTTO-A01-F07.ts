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
    featureId: 'BUTTO-A01-F07',
    title: 'Overflow into a menu',
    description:
      'Buttons that do not fit move into a "more" menu, keeping their order and actions.',
    expectedBehavior:
      'Narrowing the container moves the lowest-priority buttons into the menu; choosing an entry runs the button action.',
    controls: [
      { name: 'width', label: 'Container width (px)', type: 'number', default: 260, min: 80, max: 600 },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const frame = doc.createElement('div');
      frame.style.inlineSize = `${Number(values.width)}px`;
      frame.style.maxInlineSize = '100%';
      const group = groupOf(doc, ['Cut', 'Copy', 'Paste', 'Delete'], [
        ['label', 'Edit'],
        ['overflow', 'menu'],
      ]);
      group.children[2]?.setAttribute('data-priority', '9');
      frame.append(group);
      target.append(frame);
    },
  },
  (frame) => groupSource(frame, ['Cut', 'Copy', 'Paste', 'Delete'], [['label', 'Edit'], ['overflow', 'menu']]),
);
