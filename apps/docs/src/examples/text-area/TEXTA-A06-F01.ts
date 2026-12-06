import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F01',
    title: 'Native form participation',
    description:
      'Acts as a form-associated control that submits its value under a field name, resets to defaults, and supports configurable submission formats.',
    expectedBehavior:
      'Submitting the form posts the value under its name in the chosen submitAs format; resetting restores defaultValue.',
    controls: [
      choice('submitAs', 'Submit as', 'text', [
        'text',
        'trimmed',
        'json',
        'lines',
        'file',
      ]),
    ],
    render(target, { submitAs }) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const el = textArea(doc, '', [
        ['name', 'message'],
        ['label', 'Message'],
        ['default-value', '  Hello from form control  '],
        ['submit-as', String(submitAs)],
        ['required', true],
      ]) as HTMLElement & {
        getFormValue?: () => string | File | FormData | null;
      };
      const status = readout(doc, 'Submit or reset the form to inspect posted payload.');
      const submitBtn = doc.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.textContent = 'Submit form';
      const resetBtn = doc.createElement('button');
      resetBtn.type = 'reset';
      resetBtn.textContent = 'Reset form';

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const payload = el.getFormValue?.();
        if (payload instanceof File) {
          status.textContent = `Submitted File: ${payload.name} (${payload.size} bytes)`;
        } else if (payload instanceof FormData) {
          status.textContent = `Submitted lines: ${JSON.stringify(payload.getAll('message'))}`;
        } else {
          status.textContent = `Submitted (${String(submitAs)}): ${JSON.stringify(payload)}`;
        }
      });
      form.addEventListener('reset', () => {
        status.textContent = 'Form reset to default value.';
      });

      const bar = actions(doc, []);
      bar.append(submitBtn, resetBtn);
      form.append(stack(doc, el, bar, status));
      target.append(form);
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['name', 'message'],
      ['label', 'Message'],
      ['default-value', 'Hello from form control'],
      ['submit-as', 'trimmed'],
      ['required', true],
    ]),
);
