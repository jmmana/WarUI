import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F17',
  'Multi-Instance Namespacing',
  'Each persist-key keeps its own progress.',
  {
    setup: ({ stage, log, button, make }) => {
      const a = make({ 'persist-key': `a-${stage.className}` });
      const b = make({ 'persist-key': `b-${stage.className}` });
      button('Advance A only', async () => {
        await a.next();
        log(`A ${a.getState().id}, B ${b.getState().id}`);
      });
      button('Clear', () => {
        void a.clearSaved();
        void b.clearSaved();
      });
    },
    code: "const a = make({ 'persist-key': `a-${stage.className}` });\nconst b = make({ 'persist-key': `b-${stage.className}` });\nbutton('Advance A only', async () => { await a.next(); log(`A ${a.getState().id}, B ${b.getState().id}`); });\nbutton('Clear', () => { void a.clearSaved(); void b.clearSaved(); });",
  },
);
