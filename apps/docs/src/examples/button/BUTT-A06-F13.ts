import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A06-F13',
  title: 'Submit and reset types',
  description: 'type submit and reset act on the owning form.',
  expectedBehavior: 'Activating submits with the button as submitter.',
  attributes: [['type', 'submit']],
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
