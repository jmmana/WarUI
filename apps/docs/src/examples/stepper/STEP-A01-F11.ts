import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F11',
  'Controlled Active Step',
  'With controlled, user moves only request; the application sets activeStep.',
  {
    attributes: [['controlled', true]],
    setup: ({ s, log, button }) => {
      const at = () =>
        log(
          `step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`,
        );
      let approve = false;
      s.on('step-change', (event) => {
        if (event.detail.requested && approve)
          s.activeStep = event.detail.to as number;
      });
      button('Next, app refuses', async () => {
        approve = false;
        await s.next();
        await s.updateComplete;
        at();
      });
      button('Next, app accepts', async () => {
        approve = true;
        await s.next();
        await s.updateComplete;
        at();
      });
    },
    code: "const at = () => log(`step ${s.getState().active + 1}/${s.getState().count} (${s.getState().id}): ${s.getState().statuses.join(', ')}`);\nlet approve = false;\ns.on('step-change', (event) => { if (event.detail.requested && approve) s.activeStep = event.detail.to as number; });\nbutton('Next, app refuses', async () => { approve = false; await s.next(); await s.updateComplete; at(); });\nbutton('Next, app accepts', async () => { approve = true; await s.next(); await s.updateComplete; at(); });",
  },
);
