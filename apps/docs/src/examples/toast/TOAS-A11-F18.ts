import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F18',
  title: 'Fault Isolation for Renderers and Callbacks',
  description: 'A failing callback does not break the others.',
  expectedBehavior:
    'The listener throws, yet the toast shows and the second listener runs.',
  code: "toast.on('visible', () => { throw new Error('bug'); });",
  run({ toast, store, button, log }) {
    store.on('visible', () => {
      throw new Error('bug in a listener');
    });
    store.on('visible', () => log('second listener still ran'));
    button('Show toast', () => toast('Still shown', { duration: 4000 }));
  },
});
