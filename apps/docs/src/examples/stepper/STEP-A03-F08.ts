import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F08',
  'Native HTML form integration',
  'native-validation uses the constraints of the fields.',
  {
    attributes: [['native-validation', true]],
    setup: ({ s, log, button, el }) => {
      const field = el('input', '', {
        name: 'email',
        type: 'email',
        required: '',
        'aria-label': 'Email',
      }) as HTMLInputElement;
      const first = el('div', '', {
        'data-id': 'account',
        'data-label': 'Account',
      });
      first.append(el('label', 'Email '), field);
      s.steps = [];
      s.append(
        first,
        el('div', 'Your plan', { 'data-id': 'plan', 'data-label': 'Plan' }),
        el('div', 'Confirm', { 'data-id': 'confirm', 'data-label': 'Confirm' }),
      );
      const type = (value: string) => {
        field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
      };
      button('Next empty', async () => {
        await s.next();
        log(
          s
            .getErrors()
            .map((e) => e.message)
            .join(),
        );
      });
      button('Fill and Next', async () => {
        type('ada@example.com');
        await s.next();
        log(s.getState().id);
      });
    },
    code: "const field = el('input', '', { name: 'email', type: 'email', required: '', 'aria-label': 'Email' }) as HTMLInputElement;\nconst first = el('div', '', { 'data-id': 'account', 'data-label': 'Account' });\nfirst.append(el('label', 'Email '), field);\ns.steps = [];\ns.append(first, el('div', 'Your plan', { 'data-id': 'plan', 'data-label': 'Plan' }), el('div', 'Confirm', { 'data-id': 'confirm', 'data-label': 'Confirm' }));\nconst type = (value: string) => { field.value = value; field.dispatchEvent(new Event('input', { bubbles: true })); };\nbutton('Next empty', async () => { await s.next(); log(s.getErrors().map((e) => e.message).join()); });\nbutton('Fill and Next', async () => { type('ada@example.com'); await s.next(); log(s.getState().id); });",
  },
);
