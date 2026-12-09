import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F08',
  'Imperative Instance API',
  'next, back, goTo, skip, reset and finish.',
  {
    setup: ({ s, log, button }) => {
      for (const [name, run] of [
        ['next', () => s.next()],
        ['back', () => s.back()],
        ['goTo(3)', () => s.goTo(3)],
        ['finish', () => s.finish()],
      ] as const)
        button(name, async () => {
          log(`${name} -> ${await run()}`);
        });
      button('reset', () => s.reset());
    },
    code: "for (const [name, run] of [['next', () => s.next()], ['back', () => s.back()], ['goTo(3)', () => s.goTo(3)], ['finish', () => s.finish()]] as const) button(name, async () => { log(`${name} -> ${await run()}`); });\nbutton('reset', () => s.reset());",
  },
);
