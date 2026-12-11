import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F06',
  title: 'Svelte adapter: readable store',
  description: 'The core as a Svelte-compatible readable store.',
  expectedBehavior:
    'The store contract (subscribe called now and on change) works with $toasts in Svelte and with runes through fromStore.',

  code: 'const { toasts, show } = createSvelteToaster();\n// Svelte: {#each $toasts as t}{t.message}{/each}',
  run({ button, log, toasterId }) {
    button('Subscribe and show', async () => {
      const { createSvelteToaster } = await import('@warlockcode/warui');
      const svelte = createSvelteToaster(toasterId);
      const off = svelte.toasts.subscribe((list) =>
        log(`store value: ${list.length} toast(s)`),
      );
      svelte.show('From a Svelte-style store', { duration: 2000 });
      setTimeout(off, 3000);
    });
  },
});
