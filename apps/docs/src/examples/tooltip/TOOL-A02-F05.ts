import {
  check,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F05',
    title: 'Follow the pointer',
    description:
      'Track a pointer inside the trigger and keep keyboard focus anchored to the element.',
    expectedBehavior:
      'Move across the chart for a moving tooltip. Tab to it for a fixed tooltip.',
    controls: [check('smooth', 'Smooth cursor tracking', true)],
    render(target, { smooth }) {
      const { button, tip } = demo(target);
      const chart = button('Quarterly sales chart');
      chart.style.cssText = 'width:min(100%,22rem);height:8rem';
      tip(chart, {
        content: 'Quarterly sales increased 8%',
        followCursor: true,
        cursorSmoothing: smooth ? 0.6 : 0,
        openDelay: 0,
      });
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Quarterly sales chart</button>', [
      ['follow-cursor', true],
      ['cursor-smoothing', '0.6'],
      ['content', 'Quarterly sales increased 8%'],
    ]),
);
