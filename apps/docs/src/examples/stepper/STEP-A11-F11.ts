import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F11',
  'Custom Async Storage Adapter',
  'storage accepts an object with async get, set and remove.',
  {
    setup: ({ s, log, button }) => {
      const memory = new Map<string, string>();
      s.storage = {
        get: async (k) => memory.get(k) ?? null,
        set: async (k, v) => {
          await new Promise((done) => setTimeout(done, 50));
          memory.set(k, v);
          log('stored in the adapter');
        },
        remove: async (k) => {
          memory.delete(k);
        },
      };
      s.persistKey = 'adapter';
      button('Next', () => s.next());
    },
    code: "const memory = new Map<string, string>();\ns.storage = { get: async (k) => memory.get(k) ?? null, set: async (k, v) => { await new Promise((done) => setTimeout(done, 50)); memory.set(k, v); log('stored in the adapter'); }, remove: async (k) => { memory.delete(k); } };\ns.persistKey = 'adapter';\nbutton('Next', () => s.next());",
  },
);
