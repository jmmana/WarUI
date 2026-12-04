import {
  check,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F05',
    title: 'Manual and controlled state',
    description:
      'Use a method or a property to show a tooltip. A controlled owner can accept or refuse a request.',
    expectedBehavior:
      'Show and Hide work directly in uncontrolled mode. In controlled mode, the request waits for approval unless Reject requests is selected.',
    controls: [
      check('controlled', 'Controlled', true),
      check('reject', 'Reject requests'),
    ],
    render(target, { controlled, reject }) {
      const { stage, button, tip, output } = demo(target);
      const state = output('Hidden');
      const tooltip = tip(button('Step 1'), {
        trigger: 'manual',
        content: 'Start by creating a plan',
        controlled: controlled === true,
      });
      tooltip.addEventListener('war-open-request', (event) => {
        if (reject) state.textContent = 'Request refused';
        else
          tooltip.open = (event as CustomEvent<{ open: boolean }>).detail.open;
      });
      tooltip.addEventListener('war-show', () => {
        state.textContent = 'Shown';
      });
      tooltip.addEventListener('war-hide', () => {
        state.textContent = 'Hidden';
      });
      stage.append(
        button('Show', () => {
          tooltip.show();
        }),
        button('Hide', () => {
          tooltip.hide();
        }),
        button('Toggle property', () => {
          tooltip.open = !tooltip.open;
        }),
      );
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Step 1</button>', [
      ['trigger', 'manual'],
      ['content', 'Start by creating a plan'],
      ['open', true],
    ]),
);
