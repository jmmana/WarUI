import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F11',
  title: 'Submit guard',
  description:
    'submit-guard allows one valid submission until the form resets.',
  expectedBehavior: 'The second click is ignored.',
  attributes: [
    ['type', 'submit'],
    ['submit-guard', true],
  ],
  setup(element, log) {
    const form = element.ownerDocument.createElement('form');
    let count = 0;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      log(`submitted ${++count}`);
    });
    queueMicrotask(() => {
      element.replaceWith(form);
      form.append(element);
    });
  },
});
