import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F18',
  'Programmatic Navigation by Id',
  'goTo accepts the id of a step.',
  {
    setup: ({ s, log, button }) => {
      for (const id of ['review', 'cart', 'nowhere'])
        button(`goTo("${id}")`, async () => {
          log(`moved: ${await s.goTo(id)}, now ${s.getState().id}`);
        });
    },
    code: "for (const id of ['review', 'cart', 'nowhere']) button(`goTo(\"${id}\")`, async () => { log(`moved: ${await s.goTo(id)}, now ${s.getState().id}`); });",
  },
);
