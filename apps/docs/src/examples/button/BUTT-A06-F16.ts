import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F16',
  title: 'Submitter name and value',
  description: 'Only the activating button contributes its name and value.',
  expectedBehavior: 'The data includes intent=publish.',
  label: 'Publish',
  attributes: [
    ['type', 'submit'],
    ['name', 'intent'],
    ['value', 'publish'],
  ],
  setup(element, log) {
    const form = element.ownerDocument.createElement('form');
    const input = element.ownerDocument.createElement('input');
    input.name = 'title';
    input.defaultValue = 'Draft';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const submitter = (event as SubmitEvent).submitter as HTMLButtonElement;
      const data = new FormData(form);
      if (submitter.name) data.set(submitter.name, submitter.value);
      log(
        `${submitter.getAttribute('formaction') ?? 'submit'} ${new URLSearchParams(data as unknown as Record<string, string>).toString()}`,
      );
    });
    form.addEventListener('reset', () => log('reset'));
    queueMicrotask(() => {
      element.replaceWith(form);
      form.append(input, element);
    });
  },
});
