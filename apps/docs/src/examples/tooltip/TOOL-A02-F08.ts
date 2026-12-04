import {
  choice,
  numeric,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F08',
    title: 'Match the trigger width',
    description: 'Choose exact or minimum target width and cap long copy.',
    expectedBehavior:
      'The hint follows the requested width up to the maximum. Smaller caps wrap the text.',
    controls: [
      choice('match', 'Width mode', 'exact', ['none', 'exact', 'minimum']),
      numeric('width', 'Maximum width (px)', 220, 90, 300),
    ],
    render(target, { match, width }) {
      const { button, tip } = demo(target);
      const anchor = button('Project owner');
      anchor.style.width = '175px';
      tip(anchor, {
        open: true,
        content:
          'The project owner receives notifications for every change in status.',
        matchWidth: match === 'minimum' || match === 'none' ? match : 'exact',
        maxWidth: Number(width),
      });
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Project owner</button>', [
      ['match-width', 'exact'],
      ['max-width', '14rem'],
      ['content', 'The project owner receives notifications.'],
    ]),
);
