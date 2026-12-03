import {
  demo,
  numeric,
  sendTouch,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F04',
    title: 'Long press on touch',
    description:
      'A touch hold reveals the hint without triggering the button. The simulation lets you try a hold with a mouse.',
    expectedBehavior:
      'Hold the action on a touch screen or hold Simulate touch. The tip appears after the selected time and hides on release.',
    controls: [numeric('delay', 'Hold time (ms)', 500, 100, 1500)],
    render(target, { delay }) {
      const { stage, button, tip, output } = demo(target);
      const state = output('Action has not run.');
      const action = button('Assign', () => {
        state.textContent = 'Action ran.';
      });
      tip(action, {
        trigger: 'longpress focus',
        content: 'Assign an owner to the task',
        longPressDelay: Number(delay),
      });
      const simulate = button('Simulate touch hold');
      simulate.addEventListener('pointerdown', (event) => {
        simulate.setPointerCapture(event.pointerId);
        sendTouch(action, 'pointerdown');
      });
      simulate.addEventListener('pointerup', () => {
        sendTouch(action, 'pointerup');
      });
      simulate.addEventListener('pointercancel', () => {
        sendTouch(action, 'pointercancel');
      });
      stage.append(simulate);
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Assign</button>', [
      ['trigger', 'longpress focus'],
      ['content', 'Assign an owner to the task'],
    ]),
);
