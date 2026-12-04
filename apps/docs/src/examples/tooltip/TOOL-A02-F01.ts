import {
  choice,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F01',
    title: 'Placement on four sides',
    description: 'Choose any side with start, centre or end alignment.',
    expectedBehavior:
      'Changing the placement moves the hint while the same button remains focused.',
    controls: [
      choice('placement', 'Placement', 'top', [
        'top',
        'top-start',
        'top-end',
        'right',
        'right-start',
        'right-end',
        'bottom',
        'bottom-start',
        'bottom-end',
        'left',
        'left-start',
        'left-end',
      ]),
    ],
    render(target, { placement }) {
      const { stage, button, tip } = demo(target);
      stage.style.cssText += ';justify-content:center;min-height:12rem';
      tip(button('Account settings'), {
        placement: String(placement),
        content: 'Edit your account settings',
        open: true,
      });
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Account settings</button>', [
      ['placement', 'top-start'],
      ['content', 'Edit your account settings'],
      ['open', true],
    ]),
);
