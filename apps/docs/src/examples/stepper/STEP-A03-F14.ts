import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F14',
  'Partial saves and draft status',
  'Every change is stored under persist-key and reported by war-save.',
  {
    setup: ({ s, stage, log, button }) => {
      s.persistKey = `draft-${stage.className}`;
      s.on('save', (event) =>
        log(
          `draft saved at ${new Date(event.detail.at as number).toLocaleTimeString()}`,
        ),
      );
      button('Change a value', () =>
        s.setValue('cart', { qty: Math.ceil(Math.random() * 9) }),
      );
      button('Forget', () => s.clearSaved());
    },
    code: "s.persistKey = `draft-${stage.className}`;\ns.on('save', (event) => log(`draft saved at ${new Date(event.detail.at as number).toLocaleTimeString()}`));\nbutton('Change a value', () => s.setValue('cart', { qty: Math.ceil(Math.random() * 9) }));\nbutton('Forget', () => s.clearSaved());",
  },
);
