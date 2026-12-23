import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f05-title', 'Title', 'title')}\n${field('a01f05-notes', 'Notes', 'notes')}`;

const example: Example = {
  featureId: 'FORM-A01-F05',
  title: 'Pristine state and derived flags',
  description:
    'isPristine is !isDirty and isUntouched is !isTouched. The flags are read-only: assigning to them throws.',
  expectedBehavior:
    'The truth table follows every change; blurring without editing gives touched and pristine.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "const { isDirty, isPristine, isTouched, isUntouched } = form.formState;",
  ),
  async render(target) {
    await renderFormDemo(target, {
      fields,
      properties: { initialValues: { title: 'Draft' } },
      actions: { Reset: (form) => form.reset() },
      panel: ({ formState: state }) => ({
        dirtyAndTouched: [state.isDirty, state.isTouched],
        pristineAndUntouched: [state.isPristine, state.isUntouched],
      }),
      setup: (form, say) => {
        let chip = '';
        form.subscribe((state) => {
          const next = `${state.isDirty ? 'Dirty' : 'Pristine'}, ${state.isTouched ? 'touched' : 'untouched'}`;
          if (next !== chip) say((chip = next));
        });
      },
    });
  },
};

export default example;
