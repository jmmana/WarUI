import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F04',
  'Field messages and in-step error summary',
  'Errors are listed in the step and each one focuses its field.',
  {
    attributes: [['native-validation', true]],
    setup: ({ s, stage, log, button, el }) => {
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
      s.nativeValidation = true;
      button('Next with a bad value', async () => {
        type('nope');
        await s.next();
        await s.updateComplete;
        log(s.getErrors());
      });
      button('Click the message', () => {
        s.shadowRoot!.querySelector<HTMLElement>('.errors a')?.click();
        log(
          `focused: ${stage.ownerDocument.activeElement?.getAttribute('name') ?? 'nothing'}`,
        );
      });
    },
    code: "const field = el('input', '', { name: 'email', type: 'email', required: '', 'aria-label': 'Email' }) as HTMLInputElement;\nconst first = el('div', '', { 'data-id': 'account', 'data-label': 'Account' });\nfirst.append(el('label', 'Email '), field);\ns.steps = [];\ns.append(first, el('div', 'Your plan', { 'data-id': 'plan', 'data-label': 'Plan' }), el('div', 'Confirm', { 'data-id': 'confirm', 'data-label': 'Confirm' }));\nconst type = (value: string) => { field.value = value; field.dispatchEvent(new Event('input', { bubbles: true })); };\ns.nativeValidation = true;\nbutton('Next with a bad value', async () => { type('nope'); await s.next(); await s.updateComplete; log(s.getErrors()); });\nbutton('Click the message', () => { s.shadowRoot!.querySelector<HTMLElement>('.errors a')?.click(); log(`focused: ${stage.ownerDocument.activeElement?.getAttribute('name') ?? 'nothing'}`); });",
  },
);
