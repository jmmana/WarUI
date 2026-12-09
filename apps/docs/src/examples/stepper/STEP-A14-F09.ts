import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F09',
  'Dev-Mode Warnings',
  'debug warns about problems in the steps.',
  {
    setup: ({ s, log, button, make }) => {
      s.on('error', (event) => log(event.detail.message));
      button('Bad steps', () => {
        const other = make({ debug: '' });
        other.label = '';
        other.removeAttribute('label');
        other.steps = [{ id: 'x' }, { id: 'x' }];
        other.on('error', (event) => log(event.detail.message));
      });
    },
    code: "s.on('error', (event) => log(event.detail.message));\nbutton('Bad steps', () => { const other = make({ debug: '' }); other.label = ''; other.removeAttribute('label'); other.steps = [{ id: 'x' }, { id: 'x' }]; other.on('error', (event) => log(event.detail.message)); });",
  },
);
