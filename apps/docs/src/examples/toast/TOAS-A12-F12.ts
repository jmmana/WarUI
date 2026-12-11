import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A12-F12',
  title: 'Custom storage adapter interface',
  description: 'Plug in your own storage.',
  expectedBehavior:
    'The adapter receives load, save and clear calls; errors reach onStorageError.',

  code: 'createToaster({ history: { storage: { load, save, clear } } });',
  run({ toast, button, log, create, toasterId }) {
    let saved: unknown[] = [];
    create({
      id: toasterId,
      history: {
        writeDebounceMs: 0,
        storage: {
          load: () => Promise.resolve([]),
          save: (entries) => {
            saved = entries;
            log(`adapter.save(${entries.length})`);
          },
          clear: () => {
            saved = [];
          },
        },
        onStorageError: (error) => log(`storage error: ${String(error)}`),
      },
    });
    button('Add entry', () => {
      toast('Adapter entry').dismiss();
      log(`saved so far: ${saved.length}`);
    });
  },
});
