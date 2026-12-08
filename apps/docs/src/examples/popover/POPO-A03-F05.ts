import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F05',
  'Forms inside popovers',
  'Submit the form: the value is logged and the popover closes.',
  {
    attributes: [
      ['auto-focus', true],
      ['heading', 'Rename'],
    ],
    setup: ({ pop, log, button, el }) => {
      const form = el('form') as HTMLFormElement;
      form.innerHTML =
        '<label>Name <input name="name" required value="Report"></label> <button>Save</button>';
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log(`saved ${String(new FormData(form).get('name'))}`);
        void pop.hide('action');
      });
      pop.append(form);
    },
    code: "const form = el('form') as HTMLFormElement;\nform.innerHTML = '<label>Name <input name=\"name\" required value=\"Report\"></label> <button>Save</button>';\nform.addEventListener('submit', (event) => {\n  event.preventDefault();\n  log(`saved ${String(new FormData(form).get('name'))}`);\n  void pop.hide('action');\n});\npop.append(form);",
  },
);
