import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F03',
  title: 'Per-Toast Duration Override',
  description: 'A duration on the toast wins over type and region defaults.',
  expectedBehavior: 'The log shows the value used and where it came from.',
  code: "toast.error('Failed', { duration: 1500 });",
  run({ toast, store, button, log }) {
    store.configure({ defaultDuration: 4000, durationByType: { error: 7000 } });
    const show = (
      source: string,
      type: 'info' | 'error',
      duration?: number,
    ) => {
      const { id } = toast[type](source, { duration });
      log(`${source}: ${store.find((t) => t.id === id)?.duration} ms`);
    };
    button('Region default', () => show('region default', 'info'));
    button('Type default', () => show('type default', 'error'));
    button('Own value', () => show('own value', 'error', 1500));
  },
});
