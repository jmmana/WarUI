import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F17',
  title: 'Constraint validation',
  description: 'Invalid forms block submission unless formnovalidate is set.',
  expectedBehavior: 'An empty required field stops the submit.',
  attributes: [['type', 'submit']],
  setup(element, log) {
    const form = element.ownerDocument.createElement('form');
    const input = element.ownerDocument.createElement('input');
    input.name = 'title';
    input.defaultValue = 'Draft';
    input.required = true;
    input.defaultValue = '';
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
