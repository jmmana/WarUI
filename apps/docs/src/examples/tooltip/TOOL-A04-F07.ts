import {
  guideExample,
  guideSource,
  demo,
  check,
} from '../../lib/tooltip-guide-example.js';
export default guideExample(
  {
    featureId: 'TOOL-A04-F07',
    title: 'Shared help mode',
    description:
      'Explore a group of labelled controls with a shared help-mode banner.',
    expectedBehavior:
      'Enable help mode, then hover or tap either item. Exit help mode closes its hints across the group.',
    controls: [check('enabled', 'Start in help mode')],
    render(target, { enabled }) {
      const { button, guide, key } = demo(target);
      const first = guide(button('Save'), {
        helpGroup: key,
        helpMode: enabled === true,
        content: 'Save this report.',
      });
      guide(button('Share'), {
        helpGroup: key,
        content: 'Share with the team.',
      });
      button('Enable help mode', () => {
        first.helpMode = true;
      });
    },
  },
  (frame) =>
    guideSource(
      frame,
      '<button type="button">Feature</button>',
      [
        ['help-group', 'toolbar'],
        ['help-mode', true],
        ['content', 'Save this report.'],
      ],
      '',
    ),
);
