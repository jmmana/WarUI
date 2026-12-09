import {
  warResizableBoxExample,
  drag,
  press,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F12',
  'Safe usage inside `<form>` without accidental form submission',
  'Ensures any internal resize or reset buttons inside `WarResizableBox` use explicit non-submitting button semantics (`type="button"`) so interacting with handles or reset controls inside a `<form>` nev',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      const form = el('form');
      s.before(form);
      form.append(s);
      let submits = 0;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        submits++;
      });
      button('Click and key a handle', async () => {
        await drag(s, 'se', 10, 10);
        await press(s, 'se', 'Enter');
        log(
          `form submits: ${submits}, handle type=${s.shadowRoot!.querySelector('.handle')!.getAttribute('type')}`,
        );
      });
    },
    code: "const form = el('form'); s.before(form); form.append(s);\nlet submits = 0;\nform.addEventListener('submit', (e) => { e.preventDefault(); submits++; });\nbutton('Click and key a handle', async () => { await drag(s, 'se', 10, 10); await press(s, 'se', 'Enter'); log(`form submits: ${submits}, handle type=${s.shadowRoot!.querySelector('.handle')!.getAttribute('type')}`); });",
  },
);
