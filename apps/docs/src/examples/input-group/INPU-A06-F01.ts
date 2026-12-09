import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F01',
  'Native form participation',
  'The group submits with its form like any field.',
  {
    attributes: [
      ['label', 'Nickname'],
      ['name', 'nick'],
    ],
    setup: ({ g, stage, log, el }) => {
      const form = el('form') as HTMLFormElement;
      const submit = el('button', 'Submit form', { type: 'submit' });
      form.append(g, submit);
      stage.append(form);
      g.value = 'neo';
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log([...new FormData(form).entries()]);
      });
    },
    code: "const form = el('form') as HTMLFormElement;\nconst submit = el('button', 'Submit form', { type: 'submit' });\nform.append(g, submit);\nstage.append(form);\ng.value = 'neo';\nform.addEventListener('submit', (event) => { event.preventDefault(); log([...new FormData(form).entries()]); });",
  },
);
