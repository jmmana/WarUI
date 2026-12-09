import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F18',
  'Custom Transition Hooks',
  'Run your own animation from the transition events.',
  {
    attributes: [['transition', 'fade']],
    setup: ({ s, log, button }) => {
      s.on('transition-start', () => {
        const panel = s.shadowRoot!.querySelector<HTMLElement>('.panels')!;
        panel.animate(
          [{ transform: 'scale(.9)' }, { transform: 'scale(1)' }],
          300,
        );
        log(`running ${panel.getAnimations().length} animation`);
      });
      button('Next', () => s.next());
    },
    code: "s.on('transition-start', () => { const panel = s.shadowRoot!.querySelector<HTMLElement>('.panels')!; panel.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], 300); log(`running ${panel.getAnimations().length} animation`); });\nbutton('Next', () => s.next());",
  },
);
