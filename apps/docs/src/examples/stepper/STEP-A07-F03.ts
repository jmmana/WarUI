import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F03',
  'Custom connector template',
  'connectorTemplate replaces the line between headers.',
  {
    setup: ({ s, button, el }) => {
      button('Arrows', () => {
        s.connectorTemplate = () =>
          el('span', '→', {
            'aria-hidden': 'true',
            style: 'padding-inline:.5rem',
          });
      });
      button('Lines', () => {
        s.connectorTemplate = null;
      });
    },
    code: "button('Arrows', () => { s.connectorTemplate = () => el('span', '→', { 'aria-hidden': 'true', style: 'padding-inline:.5rem' }); });\nbutton('Lines', () => { s.connectorTemplate = null; });",
  },
);
