import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F13',
  'Unsaved-changes leave guard',
  'warn-unsaved asks the browser to confirm leaving the page while there are changes.',
  {
    attributes: [['warn-unsaved', true]],
    setup: ({ s, log, button }) => {
      const probe = () => {
        const event = new Event('beforeunload', { cancelable: true });
        window.dispatchEvent(event);
        log(`leaving blocked: ${event.defaultPrevented}`);
      };
      button('Clean', probe);
      button('Change', () => {
        s.setValue('cart', 1);
        probe();
      });
      button('Save', async () => {
        await s.save();
        probe();
      });
    },
    code: "const probe = () => { const event = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(event); log(`leaving blocked: ${event.defaultPrevented}`); };\nbutton('Clean', probe);\nbutton('Change', () => { s.setValue('cart', 1); probe(); });\nbutton('Save', async () => { await s.save(); probe(); });",
  },
);
