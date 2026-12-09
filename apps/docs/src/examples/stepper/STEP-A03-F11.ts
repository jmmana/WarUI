import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F11',
  'Cross-step dependent rules and invalidation cascade',
  'Changing an earlier answer can withdraw completion of a later step.',
  {
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      s.on('step-change', () => {});
      button('Complete two steps', async () => {
        s.setCompleted('cart', true);
        s.setCompleted('pay', true);
        await s.updateComplete;
        at();
      });
      button('Change the cart', async () => {
        s.setValue('cart', { qty: 5 });
        s.setCompleted('pay', false);
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\ns.on('step-change', () => {});\nbutton('Complete two steps', async () => { s.setCompleted('cart', true); s.setCompleted('pay', true); await s.updateComplete; at(); });\nbutton('Change the cart', async () => { s.setValue('cart', { qty: 5 }); s.setCompleted('pay', false); await s.updateComplete; at(); });",
  },
);
