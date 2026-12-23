import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f10-title', 'Title', 'title')}\n${field('a01f10-owner', 'Owner', 'owner')}`;

const example: Example = {
  featureId: 'FORM-A01-F10',
  title: 'Rebasing initial values after save',
  description:
    'reset(saved, { keepDirtyValues }) makes what the server saved the new start; edits made during the save can survive.',
  expectedBehavior:
    'After the save the form is pristine, except for fields typed while it ran when they are kept.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'keep', label: 'Keep edits made during the save', type: 'checkbox', default: true },
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 2000, min: 0, max: 5000 },
  ],
  sources: demoSources(
    fields,
    "const sent = await form.getValues();\nconst saved = await save(sent);\nawait form.reset(saved, { keepDirtyValues: true });\nform.getInitialValues(); // the saved values\n// Or only move the start: await form.setInitialValues(saved);",
  ),
  async render(target, values) {
    const latency = Number(values['latency'] ?? 2000);
    await renderFormDemo(target, {
      fields,
      properties: { initialValues: { title: 'Draft', owner: 'Ada' } },
      actions: {
        Save: async (form, say) => {
          const sent = await form.getValues();
          say('Saving');
          await new Promise((resolve) => setTimeout(resolve, latency));
          // The server answers with what was sent.
          await form.reset(sent, { keepDirtyValues: values['keep'] !== false });
          say('Saved');
        },
      },
      panel: (form) => ({
        values: form.formState.values,
        initialValues: form.getInitialValues(),
        dirtyFields: form.dirtyFields,
      }),
    });
  },
};

export default example;
