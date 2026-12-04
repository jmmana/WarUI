import {
  guideExample,
  guideSource,
  demo,
  check,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F04',
    title: 'Spotlight and dimming',
    description: 'Dim the surrounding area while spotlighting one control.',
    expectedBehavior:
      'Show the spotlight, then try the surrounding control with Click through on and off. Press Escape to close.',
    controls: [check('through', 'Click through dimmed area')],
    render(target, { through }) {
      const { button, guide, output } = demo(target);
      const count = output('Outside action has not run.');
      const focus = button('Export');
      const hint = guide(focus, {
        spotlight: { padding: 12, clickThrough: through === true },
        content: 'Find the export action here.',
      });
      button('Show spotlight', () => {
        void hint.show();
      });
      button('Outside action', () => {
        count.textContent = 'Outside action ran.';
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [
        ['spotlight', true],
        ['content', 'Find the export action here.'],
      ],
      'guide.spotlight = { padding: 12, clickThrough: false };',
    ),
);
