import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F04',
  title: 'Angular adapter: injectable service and signal state',
  description:
    'provideWarToast and WarToastService (with a state signal) are exported from @warlockcode/warui-angular.',
  expectedBehavior:
    'provideWarToast and WarToastService (with a state signal) are exported from @warlockcode/warui-angular. The button drives the same core store the adapter wraps.',

  code: "bootstrapApplication(App, { providers: [provideWarToast({ toasterId: 'main' })] });\n// const toast = inject(WarToastService); toast.show('Saved'); toast.state();",
  run({ button, log, store }) {
    button('Show through the shared store', () => {
      const handle = store.show('From the angular adapter store', {
        duration: 3000,
      });
      log(`shown ${handle.id}; toasts now: ${store.getAll().length}`);
    });
  },
});
