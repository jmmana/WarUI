import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F03',
  title: 'React adapter: provider and useToast hook',
  description:
    'WarToasterProvider, useToast and useToasterState (useSyncExternalStore) are exported from @warlockcode/warui-react.',
  expectedBehavior:
    'WarToasterProvider, useToast and useToasterState (useSyncExternalStore) are exported from @warlockcode/warui-react. The button drives the same core store the adapter wraps.',

  code: '<WarToasterProvider toasterId="main">\n  <App />\n</WarToasterProvider>\n// const toast = useToast(); toast.success(\'Saved\');\n// const toasts = useToasterState();',
  run({ button, log, store }) {
    button('Show through the shared store', () => {
      const handle = store.show('From the react adapter store', {
        duration: 3000,
      });
      log(`shown ${handle.id}; toasts now: ${store.getAll().length}`);
    });
  },
});
