import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a01f24-name', 'Name', 'name')}\n${field('a01f24-city', 'City', 'city')}`;

const example: Example = {
  featureId: 'FORM-A01-F24',
  title: 'Asynchronous initial values',
  description:
    'initialValues may be a function that returns a promise. Fields are disabled and the form is aria-busy while it loads; a failure shows a message with Retry and calls onInitialLoadError.',
  expectedBehavior:
    'The form loads, fills in and is pristine. A simulated error offers Retry; Reload fetches again and starts over.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'latency',
      label: 'Latency (ms)',
      type: 'number',
      default: 1500,
      min: 0,
      max: 5000,
    },
    { name: 'fail', label: 'Simulate error', type: 'checkbox', default: false },
  ],
  sources: demoSources(
    fields,
    "form.initialValues = () => fetch('/profile').then((answer) => answer.json());\nform.onInitialLoadError = (error) => console.error(error);\nform.formState.isLoadingInitial;\nawait form.reloadInitialValues();",
  ),
  async render(target, values) {
    let isFailing = values['fail'] === true;
    const load = async () => {
      await new Promise((resolve) =>
        setTimeout(resolve, Number(values['latency'] ?? 1500)),
      );
      if (!isFailing) return { name: 'Ada', city: 'London' };
      // Only the first try fails, so Retry can be seen working.
      isFailing = false;
      throw new Error('the server did not answer');
    };
    await renderFormDemo(target, {
      fields,
      properties: { initialValues: load },
      actions: { Reload: (form) => form.reloadInitialValues() },
      panel: (form) => ({
        isLoadingInitial: form.formState.isLoadingInitial,
        hasInitialError: form.formState.hasInitialError,
        isDirty: form.isDirty,
        values: form.formState.values,
      }),
    });
  },
};

export default example;
