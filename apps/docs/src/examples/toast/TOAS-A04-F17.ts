import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A04-F17',
  title: 'Timer Behavior on Toast Update',
  description: 'Choose what an update does to the countdown.',
  expectedBehavior:
    'reset gives the success toast its full time; keep leaves the time that was left.',
  code: "toast.update(id, { type: 'success', timer: 'keep' });",
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'text');
    for (const timer of ['reset', 'keep'] as const)
      button(`Update with ${timer}`, () => {
        const { id } = toast.info('Working', { duration: 8000 });
        setTimeout(() => {
          toast.update(id, { type: 'success', message: 'Done', timer });
          log(`${timer}: ${store.getRemaining(id)} ms left`);
        }, 3000);
      });
  },
});
