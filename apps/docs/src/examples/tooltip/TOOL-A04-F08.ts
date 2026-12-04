import {
  guideExample,
  guideSource,
  demo,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F08',
    title: 'Learn-more links',
    description: 'Attach a documentation URL to a guide.',
    expectedBehavior:
      'Open the guide. Learn the full workflow opens the external reference in a new tab with a visible external marker.',
    controls: [],
    render(target) {
      const { button, guide } = demo(target);
      const hint = guide(button('Templates'), {
        content: 'Start with a reusable template.',
        learnMore: {
          url: 'https://github.com/jmmana/WarUI/issues/2431',
          label: 'Learn the full workflow',
        },
      });
      button('Show hint', () => {
        void hint.show();
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [['content', 'Start with a reusable template.']],
      "guide.learnMore = { url: 'https://github.com/jmmana/WarUI/issues/2431', label: 'Learn the full workflow' };",
    ),
);
