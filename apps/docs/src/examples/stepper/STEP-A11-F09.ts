import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F09',
  'LocalStorage Progress Persistence',
  'persist-key stores progress in localStorage.',
  {
    setup: ({ stage, log, button, make }) => {
      const key = `wizard-${stage.className}`;
      const open = async (attributes: Record<string, string> = {}) => {
        const other = make({ 'persist-key': key, ...attributes });
        await other.updateComplete;
        await new Promise((done) => setTimeout(done, 60));
        return other;
      };
      button('Create and advance', async () => {
        const a = await open();
        await a.next();
        log(a.getState().id);
      });
      button('Create again', async () => {
        const b = await open();
        log(`restored at ${b.getState().id}`);
      });
      button('Clear', () => {
        localStorage.removeItem(key);
      });
    },
    code: "const key = `wizard-${stage.className}`;\nconst open = async (attributes: Record<string, string> = {}) => { const other = make({ 'persist-key': key, ...attributes }); await other.updateComplete; await new Promise((done) => setTimeout(done, 60)); return other; };\nbutton('Create and advance', async () => { const a = await open(); await a.next(); log(a.getState().id); });\nbutton('Create again', async () => { const b = await open(); log(`restored at ${b.getState().id}`); });\nbutton('Clear', () => { localStorage.removeItem(key); });",
  },
);
