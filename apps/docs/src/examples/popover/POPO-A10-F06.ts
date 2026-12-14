import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F06',
  'Forms library integration',
  'External form state drives the popover picker without fighting user input; the validation message follows the library.',
  {
    attributes: [
      ['picker', 'text'],
      ['variant', 'validation'],
      ['content', 'Form popover'],
    ],
    setup: ({ pop, stage, el, button, log }) => {
      const out = el('output');
      stage.append(out);
      const show = () => {
        out.textContent = `value = ${JSON.stringify(pop.value)}, messages = ${JSON.stringify(pop.validationMessages ?? [])}`;
      };
      pop.addEventListener('war-change', show);
      button('library sets value + error', () => {
        pop.value = 'x';
        pop.validationMessages = ['Too short'];
        void pop.updateComplete.then(show);
      });
      button('library clears', () => {
        pop.value = '';
        pop.validationMessages = undefined;
        void pop.updateComplete.then(show);
      });
      show();
    },
    code: "form.setFieldValue('note', 'x'); pop.value = 'x';\\npop.validationMessages = form.errors.note;",
  },
);
