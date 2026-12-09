import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F13',
  'Panel Transition Lifecycle Events',
  'war-transition-start and war-transition-end frame each change.',
  {
    attributes: [['transition', 'fade']],
    setup: ({ s, log, button }) => {
      s.on('transition-start', (event) => log(`start ${event.detail.step}`));
      s.on('transition-end', (event) => log(`end ${event.detail.step}`));
      button('Next', () => s.next());
    },
    code: "s.on('transition-start', (event) => log(`start ${event.detail.step}`));\ns.on('transition-end', (event) => log(`end ${event.detail.step}`));\nbutton('Next', () => s.next());",
  },
);
