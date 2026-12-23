import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = '<div data-questions></div>';

interface Question {
  id: string;
  label: string;
}

const START = JSON.stringify([
  { id: 'name', label: 'Your name' },
  { id: 'role', label: 'Your role' },
  { id: 'team.size', label: 'Team size' },
]);

const getPath = (id: string): string =>
  `answers.${id.replace(/[.[\]\\]/g, '\\$&')}`;

const example: Example = {
  featureId: 'FORM-A02-F20',
  title: 'Fields from data',
  description:
    'Paths built at run time bind as they appear; drawing the same path again keeps its value. renameField(from, to, { preserveValue }) moves a field with its state and rejects a taken path; getRegisteredPaths() lists them.',
  expectedBehavior:
    'Adding registers a path; renaming moves the answer when preserving.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'questions',
      label: 'Questions (JSON)',
      type: 'text',
      default: START,
    },
    {
      name: 'preserve',
      label: 'Keep the value on rename',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "await form.renameField('answers.role', 'answers.job', { preserveValue: true });\nform.getRegisteredPaths();",
  ),
  async render(target, values) {
    let questions: Question[];
    try {
      questions = JSON.parse(
        String(values['questions'] ?? START),
      ) as Question[];
    } catch {
      questions = JSON.parse(START) as Question[];
    }
    const draw = (form: Element) => {
      const box = form.querySelector('[data-questions]')!;
      for (const { id, label } of questions) {
        if (box.querySelector(`[data-id="${CSS.escape(id)}"]`)) continue;
        const row = form.ownerDocument.createElement('label');
        row.dataset['id'] = id;
        row.textContent = `${label || id} `;
        const input = form.ownerDocument.createElement('input');
        input.name = getPath(id);
        row.append(input);
        box.append(row);
      }
    };
    await renderFormDemo(target, {
      fields,
      actions: {
        'Add question': (form) => {
          const id = `q${questions.length + 1}`;
          questions.push({ id, label: `Question ${questions.length + 1}` });
          draw(form);
        },
        'Rename role to job': (form, say) =>
          form
            .renameField(getPath('role'), getPath('job'), {
              preserveValue: values['preserve'] !== false,
            })
            .catch((error: unknown) => say(String(error))),
        'Rename name to role': (form, say) =>
          form
            .renameField(getPath('name'), getPath('role'))
            .catch((error: unknown) => say(String(error))),
      },
      panel: (form) => ({
        values: form.getValues(),
        paths: form.getRegisteredPaths(),
      }),
      setup: draw,
    });
  },
};

export default example;
