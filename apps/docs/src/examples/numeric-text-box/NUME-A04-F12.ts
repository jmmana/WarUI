import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A04-F12',
  'Form-level summaries',
  'Collect every field error and focus the first.',
  [
    ['label', 'Required amount'],
    ['required', true],
    ['name', 'amount'],
  ],
  (field) => {
    queueMicrotask(() => {
      const note = field.ownerDocument.createElement('button');
      note.textContent = 'Show errors';
      note.addEventListener('click', () => {
        const list = (field as unknown as { errors: { message: string }[] })
          .errors;
        note.textContent = list.map((e) => e.message).join(' ') || 'No errors';
        (field as unknown as { focusFirstError(): boolean }).focusFirstError();
      });
      field.after(note);
    });
  },
);
