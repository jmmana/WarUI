import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F04',
  'Vue integration',
  'v-model style binding without update loops: assigning the same value again fires no event.',
  {
    attributes: [
      ['picker', 'text'],
      ['content', 'Vue popover'],
    ],
    setup: ({ pop, stage, el, button, log }) => {
      let model = '';
      let events = 0;
      const out = el('output');
      stage.append(out);
      const show = () => {
        out.textContent = `model = ${JSON.stringify(model)}, update events = ${events}`;
      };
      pop.addEventListener('war-change', (event) => {
        events += 1;
        model = (event as CustomEvent<{ value: string }>).detail.value;
        show();
      });
      button('model = "a" (x2)', () => {
        pop.value = 'a';
        pop.value = 'a';
        void pop.updateComplete.then(show);
      });
      show();
    },
    code: "pop.addEventListener('war-change', (e) => emit('update:modelValue', e.detail.value));\\nwatch(model, (v) => { if (pop.value !== v) pop.value = v; });",
  },
);
