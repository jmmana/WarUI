import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F05',
  'Validation trigger timing',
  'validate-on runs on leave, on every change or only on submit.',
  {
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
      s.validators = {
        account: ({ values }) =>
          String((values.account as { email?: string })?.email ?? '').includes(
            '@',
          ) || 'Enter an email',
      };
      s.on('validate', (event) =>
        log(`validated ${event.detail.step}: ${event.detail.ok}`),
      );
      for (const mode of ['change', 'leave', 'submit'] as const)
        button(mode, async () => {
          s.validateOn = mode;
          log(`-- ${mode}: typing`);
          type('x');
          await new Promise((done) => setTimeout(done, 20));
          log('-- leaving');
          await s.next();
          s.reset();
        });
    },
    code: "const field = el('input', '', { name: 'email', type: 'email', required: '', 'aria-label': 'Email' }) as HTMLInputElement;\nconst first = el('div', '', { 'data-id': 'account', 'data-label': 'Account' });\nfirst.append(el('label', 'Email '), field);\ns.steps = [];\ns.append(first, el('div', 'Your plan', { 'data-id': 'plan', 'data-label': 'Plan' }), el('div', 'Confirm', { 'data-id': 'confirm', 'data-label': 'Confirm' }));\nconst type = (value: string) => { field.value = value; field.dispatchEvent(new Event('input', { bubbles: true })); };\ns.validators = { account: ({ values }) => String((values.account as { email?: string })?.email ?? '').includes('@') || 'Enter an email' };\ns.on('validate', (event) => log(`validated ${event.detail.step}: ${event.detail.ok}`));\nfor (const mode of ['change', 'leave', 'submit'] as const) button(mode, async () => { s.validateOn = mode; log(`-- ${mode}: typing`); type('x'); await new Promise((done) => setTimeout(done, 20)); log('-- leaving'); await s.next(); s.reset(); });",
  },
);
