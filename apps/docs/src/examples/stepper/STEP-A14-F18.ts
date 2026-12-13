import { warStepperApplyPlayground, warStepperStories, warStepperStoriesMeta } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A14-F18', 'Storybook-Compatible Stories', 'Render a story from the CSF-style metadata.', {
  setup: ({ s, log, button }) => {
    log(`${warStepperStoriesMeta.title}: ${Object.keys(warStepperStoriesMeta.argTypes).join(', ')}`);
    for (const story of warStepperStories) {
      button(story.name, () => {
        warStepperApplyPlayground(s, { orientation: story.args.orientation as 'horizontal' | 'vertical', linear: Boolean(story.args.linear), steps: s.steps });
        log(`story ${story.name} ${JSON.stringify(story.args)}`);
      });
    }
  },
  code: 'for (const story of warStepperStories) render(story.args);',
});
