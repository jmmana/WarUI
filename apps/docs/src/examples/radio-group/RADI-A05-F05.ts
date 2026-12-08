import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F05', {
  title: 'Native form participation',
  text: 'The group submits its name and value and resets with the form.',
  props: { name: 'plan', defaultValue: 'free' },
  setup({ element, show }) {
    const form = element.ownerDocument.createElement('form');
    element.before(form);
    const send = element.ownerDocument.createElement('button');
    send.textContent = 'Submit';
    const reset = element.ownerDocument.createElement('button');
    reset.type = 'reset';
    reset.textContent = 'Reset';
    form.append(element, send, reset);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show(Object.fromEntries(new FormData(form)));
    });
  },
});
