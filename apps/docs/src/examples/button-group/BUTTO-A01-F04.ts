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
    featureId: 'BUTTO-A01-F04',
    title: 'Equal width and full width',
    description:
      'Buttons share one width or fill the container; long labels are truncated.',
    expectedBehavior:
      'Equal width makes every button as wide as the widest; block fills the container and long labels end with an ellipsis.',
    controls: [
      check('equalWidth', 'Equal width', true),
      check('block', 'Block', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = groupOf(
        doc,
        ['OK', 'A very long label that does not fit', 'Cancel'],
        [
          ['label', 'Answer'],
          ...when('equal-width', values.equalWidth),
          ...when('block', values.block),
        ],
      );
      group.style.maxInlineSize = '24rem';
      target.append(group);
    },
  },
  (frame) => groupSource(frame, ['OK', 'A very long label that does not fit', 'Cancel'], [['label', 'Answer'], ['equal-width', true]]),
);
