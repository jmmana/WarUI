import {
  choice,
  demo,
  sendTouch,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F12',
    title: 'Touch defaults',
    description:
      'A tap shows the tooltip while still running the button action once.',
    expectedBehavior:
      'On a touch screen tap Save, or use the simulator. The activation count increments on one tap. Tap elsewhere to dismiss the tip.',
    controls: [choice('touch', 'Touch hint', 'tap', ['tap', 'none'])],
    render(target, { touch }) {
      const { stage, button, tip, output } = demo(target);
      const status = output('Activations: 0');
      let count = 0;
      const save = button('Save', () => {
        status.textContent = `Activations: ${++count}`;
      });
      tip(save, {
        touch: touch === 'none' ? 'none' : 'tap',
        content: 'Save the current plan',
      });
      stage.append(
        button('Simulate touch tap', () => {
          sendTouch(save, 'pointerdown');
          sendTouch(save, 'pointerup');
          sendTouch(save, 'click', { detail: 1 });
        }),
        button('Outside action'),
      );
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Save</button>', [
      ['touch', 'tap'],
      ['content', 'Save the current plan'],
    ]),
);
