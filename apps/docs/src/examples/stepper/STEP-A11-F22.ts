import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A11-F22', 'Post-Hydration Storage Restore Without Mismatch', 'Storage is read only after hydration; user navigation cancels a slow restore.', {
  setup: ({ s, log, button }) => {
    const store = new Map<string, string>();
    store.set('demo', JSON.stringify({ version: 1, at: Date.now(), active: 'pay', completed: [], skipped: [], visited: [], values: {} }));
    s.persistKey = 'demo';
    s.persistence = { restoreTiming: 'afterHydration', restorePlaceholder: 'skeleton' };
    s.storage = {
      get: (key: string) => { log('storage read'); return store.get(key) ?? null; },
      set: (key: string, value: string) => { store.set(key, value); },
      remove: (key: string) => { store.delete(key); },
    };
    s.addEventListener('war-hydrated', () => log('hydrated'));
    s.addEventListener('war-step-change', () => log(`step ${s.activeStep + 1}`));
    button('Next', () => s.next());
  },
  code: "s.persistKey = 'demo';\ns.persistence = { restoreTiming: 'afterHydration', restorePlaceholder: 'skeleton' };",
});
