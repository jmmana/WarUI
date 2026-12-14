import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F06',
  'Forms and state integration',
  'A store and a form field follow the list; dirty state, reset and outside updates work.',
  {
    setup: ({ d, stage, el, button, log }) => {
      const form = el('form', '', { style: 'order:3' }) as HTMLFormElement;
      const field = el('input', '', {
        type: 'hidden',
        name: 'section',
      }) as HTMLInputElement;
      const state = el('output', 'dirty: false');
      form.append(field, state);
      const baseline = 'introduction';
      const store = { value: baseline };
      const sync = () => {
        field.value = store.value;
        state.textContent = `dirty: ${store.value !== baseline}, field: ${store.value}`;
      };
      d.value = baseline;
      sync();
      d.addEventListener('war-value-change', (event) => {
        // An outside write that equals the model is ignored, so nothing fights.
        const next = (event as CustomEvent<string>).detail;
        if (next === store.value) return;
        store.value = next;
        sync();
        log(`list -> store: ${next}`);
      });
      stage.append(
        form,
        button('Store sets usage', () => {
          store.value = 'usage';
          d.value = 'usage';
          sync();
        }),
        button('Reset', () => {
          store.value = baseline;
          d.value = baseline;
          sync();
        }),
      );
    },
    code: "const store = { value: 'introduction' };\nd.value = store.value;\nd.addEventListener('war-value-change', (event) => {\n  const next = (event as CustomEvent<string>).detail;\n  if (next === store.value) return;\n  store.value = next; // list -> store\n});\n// store -> list: d.value = store.value; reset: store.value = baseline",
  },
);
