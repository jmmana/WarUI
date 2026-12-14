import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F07',
  title: 'Solid adapter: signals',
  description: 'Toaster state as a fine-grained signal.',
  expectedBehavior:
    'createToastSignal takes any signal factory (Solid createSignal shape) and sets it once per store change.',

  code: 'const { toasts } = createToastSignal(createSignal);\n// Solid: <For each={toasts()}>{(t) => <p>{t.message}</p>}</For>',
  run({ button, log, toasterId }) {
    button('Create signal and show', async () => {
      const { createToastSignal } = await import('@warlockcode/warui');
      let current: readonly unknown[] = [];
      const signal = createToastSignal(
        <T>(initial: T): [() => T, (value: T) => unknown] => {
          let value = initial;
          return [
            () => value,
            (next) => {
              value = next;
              current = next as readonly unknown[];
              log(`signal set: ${current.length}`);
            },
          ];
        },
        toasterId,
      );
      signal.store.show('Signal toast', { duration: 2000 });
      setTimeout(() => signal.dispose(), 3000);
    });
  },
});
