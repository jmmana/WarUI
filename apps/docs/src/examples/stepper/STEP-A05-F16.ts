import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F16',
  'Custom Indicator Template',
  'indicatorTemplate draws the marker from the step context.',
  {
    setup: ({ s, button, el }) => {
      button('Own markers', () => {
        s.indicatorTemplate = ({ index, status }) =>
          el('b', status === 'completed' ? 'ok' : `#${index + 1}`);
      });
      button('Next', () => s.next());
    },
    code: "button('Own markers', () => { s.indicatorTemplate = ({ index, status }) => el('b', status === 'completed' ? 'ok' : `#${index + 1}`); });\nbutton('Next', () => s.next());",
  },
);
