import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A07-F20',
  'Nested steppers and sub-step composition',
  'A step can hold its own stepper.',
  {
    setup: ({ s, log, button, el, make }) => {
      const inner = make({ label: 'Address parts' });
      inner.dataset.label = 'Address';
      const first = el('div', 'Cart', { 'data-label': 'Cart' });
      s.steps = [];
      s.append(first, inner);
      button('Outer next', async () => {
        await s.next();
        log(`outer ${s.getState().active + 1}`);
      });
      button('Inner next', async () => {
        await inner.next();
        log(`inner ${inner.getState().id}, outer ${s.getState().active + 1}`);
      });
    },
    code: "const inner = make({ label: 'Address parts' });\ninner.dataset.label = 'Address';\nconst first = el('div', 'Cart', { 'data-label': 'Cart' });\ns.steps = [];\ns.append(first, inner);\nbutton('Outer next', async () => { await s.next(); log(`outer ${s.getState().active + 1}`); });\nbutton('Inner next', async () => { await inner.next(); log(`inner ${inner.getState().id}, outer ${s.getState().active + 1}`); });",
  },
);
