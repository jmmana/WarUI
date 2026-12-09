import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F02',
  'Non-Linear Mode with Free Navigation',
  'Without linear any header can be chosen.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      for (const id of ['review', 'cart', 'pay'])
        button(`Click ${id}`, async () => {
          s.shadowRoot!.querySelector<HTMLElement>(
            `[data-header="${id}"]`,
          )!.click();
          await new Promise((done) => setTimeout(done, 40));
          at();
        });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nfor (const id of ['review', 'cart', 'pay']) button(`Click ${id}`, async () => { s.shadowRoot!.querySelector<HTMLElement>(`[data-header=\"${id}\"]`)!.click(); await new Promise((done) => setTimeout(done, 40)); at(); });",
  },
);
