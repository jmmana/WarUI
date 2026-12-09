import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F12',
  title: 'Background-Tab Timer Accuracy',
  description: 'Hidden tabs do not lose or rush toasts.',
  expectedBehavior:
    'Switch tabs: the time left is kept and continues on return.',
  code: '// built in',
  run({ toast, store, region, button, log }) {
    region.setAttribute('progress', 'text');
    store.on('paused', (e) =>
      log(`paused with ${store.getRemaining(e.id)} ms`),
    );
    store.on('resumed', (e) =>
      log(`resumed with ${store.getRemaining(e.id)} ms`),
    );
    button('Show toast', () => toast('Switch tabs', { duration: 15000 }));
  },
});
