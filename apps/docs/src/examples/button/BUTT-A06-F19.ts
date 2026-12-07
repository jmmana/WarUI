import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F19',
  title: 'Web component form participation',
  description: 'The element is form associated and follows disabled fieldsets.',
  expectedBehavior: 'A disabled fieldset disables the button.',
  attributes: [['type', 'submit']],
  setup(element, log) {
    const fieldset = element.ownerDocument.createElement('fieldset');
    fieldset.disabled = true;
    queueMicrotask(() => {
      element.replaceWith(fieldset);
      fieldset.append(element);
      log('inside a disabled fieldset');
    });
  },
});
