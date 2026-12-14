import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F06',
  'Forms and state integration',
  'A store and a form field follow the menu; dirty state, reset and outside updates work.',
  {
    setup: ({ d, stage, el, button, log }) => {
      d.selectable = true;
      const form = el('form') as HTMLFormElement;
      const field = el('input', '', {
        type: 'hidden',
        name: 'action',
      }) as HTMLInputElement;
      const state = el('output', 'dirty: false');
      form.append(field, state);
      const baseline = 'open';
      const store = { value: baseline };
      const sync = () => {
        field.value = store.value;
        state.textContent = `dirty: ${store.value !== baseline}, field: ${store.value}`;
      };
      d.value = baseline;
      sync();
      d.addEventListener('war-change', (event) => {
        // A write that equals the model is ignored, so nothing fights.
        const next = (event as CustomEvent<{ value: string }>).detail.value;
        if (next === store.value) return;
        store.value = next;
        sync();
        log(`menu -> store: ${next}`);
      });
      stage.append(
        form,
        button('Store sets rename', () => {
          store.value = 'rename';
          d.value = 'rename';
          sync();
        }),
        button('Reset', () => {
          store.value = baseline;
          d.value = baseline;
          sync();
        }),
      );
    },
    code: "d.selectable = true;\nconst store = { value: 'open' };\nd.value = store.value;\nd.addEventListener('war-change', (event) => {\n  const next = (event as CustomEvent<{ value: string }>).detail.value;\n  if (next === store.value) return;\n  store.value = next; // menu -> store\n});\n// store -> menu: d.value = store.value; reset: store.value = baseline",
  },
);
