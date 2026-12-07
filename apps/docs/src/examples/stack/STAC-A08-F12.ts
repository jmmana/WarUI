import {
  action,
  apply,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F12',
    title: 'Form layout composition',
    description:
      'A form can sit inside a stack or a stack can wrap its fields; submit, validate and reset behave as in any form.',
    expectedBehavior:
      'Validate reports the state, Submit is blocked until the fields are valid, Reset clears them.',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      form.noValidate = true;
      const el = stack(doc, [], 0);
      apply(el, values, ['gap']);
      const name = doc.createElement('input');
      name.required = true;
      name.placeholder = 'Name';
      name.setAttribute('aria-label', 'Name');
      const agree = doc.createElement('input');
      agree.type = 'checkbox';
      agree.required = true;
      agree.setAttribute('aria-label', 'Agree');
      const out = readout(doc, 'Status: idle');
      const validate = () => {
        out.textContent = `Status: ${form.checkValidity() ? 'valid' : 'invalid'}`;
      };
      const submit = action(doc, 'Submit', () => form.requestSubmit());
      submit.type = 'submit';
      const reset = action(doc, 'Reset', () => {
        form.reset();
        out.textContent = 'Status: reset';
      });
      reset.type = 'button';
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        out.textContent = form.checkValidity()
          ? 'Status: submitted'
          : 'Status: blocked (invalid)';
      });
      el.append(name, agree, action(doc, 'Validate', validate), submit, reset);
      form.append(el);
      target.append(form, out);
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
