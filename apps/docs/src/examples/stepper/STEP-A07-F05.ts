import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F05',
  'Configurable built-in action bar',
  'actions shows Back, Skip and Next with your labels.',
  {
    attributes: [['actions', true]],
    setup: ({ s, button }) => {
      button('Rename', () => {
        s.actionLabels = {
          next: 'Continue',
          back: 'Previous',
          finish: 'Place order',
        };
      });
      button('Hide the bar', () => {
        s.actions = false;
      });
      button('Show', () => {
        s.actions = true;
      });
    },
    code: "button('Rename', () => { s.actionLabels = { next: 'Continue', back: 'Previous', finish: 'Place order' }; });\nbutton('Hide the bar', () => { s.actions = false; });\nbutton('Show', () => { s.actions = true; });",
  },
);
