import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F12',
  'Dirty tracking per step',
  'isDirty() says which steps have unsaved changes.',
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
      button('Type', () => {
        type('a@b.co');
        log(
          `account dirty: ${s.isDirty('account')}, plan: ${s.isDirty('plan')}`,
        );
      });
      button('save()', async () => {
        await s.save();
        log(`dirty: ${s.isDirty()}`);
      });
    },
    code: "const field = el('input', '', { name: 'email', type: 'email', required: '', 'aria-label': 'Email' }) as HTMLInputElement;\nconst first = el('div', '', { 'data-id': 'account', 'data-label': 'Account' });\nfirst.append(el('label', 'Email '), field);\ns.steps = [];\ns.append(first, el('div', 'Your plan', { 'data-id': 'plan', 'data-label': 'Plan' }), el('div', 'Confirm', { 'data-id': 'confirm', 'data-label': 'Confirm' }));\nconst type = (value: string) => { field.value = value; field.dispatchEvent(new Event('input', { bubbles: true })); };\nbutton('Type', () => { type('a@b.co'); log(`account dirty: ${s.isDirty('account')}, plan: ${s.isDirty('plan')}`); });\nbutton('save()', async () => { await s.save(); log(`dirty: ${s.isDirty()}`); });",
  },
);
