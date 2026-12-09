import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F08',
  'Pane content and slots',
  'Panes hold your own markup, which stays in the light DOM.',
  {
    setup: ({ s, log, button, el }) => {
      const form = el('div', '', { 'data-title': 'Form' });
      form.append(
        el('label', 'Name '),
        el('input', '', { 'aria-label': 'Name' }),
        el('button', 'Greet', { type: 'button' }),
      );
      form
        .querySelector('button')!
        .addEventListener('click', () =>
          log(`hello ${form.querySelector('input')!.value || 'there'}`),
        );
      s.lastElementChild!.replaceWith(form);
      button('Use the pane', () => {
        form.querySelector('input')!.value = 'Ada';
        form.querySelector('button')!.click();
      });
    },
    code: "const form = el('div', '', { 'data-title': 'Form' });\nform.append(el('label', 'Name '), el('input', '', { 'aria-label': 'Name' }), el('button', 'Greet', { type: 'button' }));\nform.querySelector('button')!.addEventListener('click', () => log(`hello ${form.querySelector('input')!.value || 'there'}`));\ns.lastElementChild!.replaceWith(form);\nbutton('Use the pane', () => { form.querySelector('input')!.value = 'Ada'; form.querySelector('button')!.click(); });",
  },
);
