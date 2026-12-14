import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F04',
  'Vue integration',
  'v-model style binding without update loops: setting the same value again fires no event.',
  {
    attributes: [
      ['selectable', ''],
      ['placeholder', 'Vue'],
    ],
    setup: ({ drop, stage, el, button, log }) => {
      let model = '';
      let events = 0;
      const out = el('output', 'model = "", update events = 0');
      stage.append(out);
      const show = () => {
        out.textContent = `model = ${JSON.stringify(model)}, update events = ${events}`;
      };
      drop.addEventListener('war-change', (event) => {
        events += 1;
        model = (event as CustomEvent<{ value: string }>).detail.value;
        show();
      });
      button('model = "rename" (x2)', () => {
        drop.value = 'rename';
        drop.value = 'rename'; // no change, no loop
        void drop.updateComplete.then(show);
      });
      show();
    },
    code: "drop.addEventListener('war-change', (e) => emit('update:modelValue', e.detail.value));\nwatch(model, (value) => { if (drop.value !== value) drop.value = value; });",
  },
);
