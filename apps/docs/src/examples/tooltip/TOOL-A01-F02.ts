import {
  check,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F02',
    title: 'Focus trigger',
    description: 'Give keyboard users the same description as pointer users.',
    expectedBehavior:
      'Tab to Copy to see the hint. Tab to the next button to hide it. With keyboard focus only enabled, mouse focus leaves it closed.',
    controls: [check('keyboard', 'Keyboard focus only', true)],
    render(target, { keyboard }) {
      const { stage, button, tip } = demo(target);
      tip(button('Copy'), {
        trigger: 'focus',
        content: 'Copy the reference number',
        focusVisibleOnly: keyboard === true,
      });
      stage.append(button('Next action'));
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Copy</button>', [
      ['trigger', 'focus'],
      ['content', 'Copy the reference number'],
      ['focus-visible-only', true],
    ]),
);
