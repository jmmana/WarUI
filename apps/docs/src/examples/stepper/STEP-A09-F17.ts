import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F17',
  'Long-Label Wrapping for Verbose Languages',
  'Long words wrap within the label width token.',
  {
    setup: ({ s, log, button }) => {
      s.updateStep('cart', {
        label: 'Datenschutzeinstellungsbestätigung und weitere Angaben',
      });
      button('Narrow labels', () =>
        s.style.setProperty('--war-stepper-label-width', '8rem'),
      );
      button('Measure', () =>
        log(
          `label ${Math.round(s.shadowRoot!.querySelector('.texts')!.getBoundingClientRect().width)}px wide`,
        ),
      );
    },
    code: "s.updateStep('cart', { label: 'Datenschutzeinstellungsbestätigung und weitere Angaben' });\nbutton('Narrow labels', () => s.style.setProperty('--war-stepper-label-width', '8rem'));\nbutton('Measure', () => log(`label ${Math.round(s.shadowRoot!.querySelector('.texts')!.getBoundingClientRect().width)}px wide`));",
  },
);
