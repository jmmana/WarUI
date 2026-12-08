import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F14',
  title: 'External form association',
  description: 'The form attribute targets a form elsewhere in the document.',
  expectedBehavior: 'The button outside the form submits it.',
  attributes: [
    ['type', 'submit'],
    ['form', 'butt-a06-external'],
  ],
  setup(element, log) {
    const form = element.ownerDocument.createElement('form');
    form.id = 'butt-a06-external';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      log('external form submitted');
    });
    queueMicrotask(() => element.after(form));
  },
});
