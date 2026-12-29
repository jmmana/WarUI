import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addButton,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const ANSWERS: Record<string, { path?: string; message: string }[]> = {
  quota: [
    { path: 'spec.replicas', message: 'Exceeds quota' },
    { path: 'spec.unknown', message: 'Not accepted' },
  ],
  name: [{ path: 'name', message: 'Already in use' }],
  object: [{ message: 'The save was refused' }],
};

const example: Example = {
  featureId: 'PROP-A12-F22',
  title: 'server errors',
  description:
    'Errors that the app gets from outside, such as a save response.',
  expectedBehavior:
    'They show whatever the gating and leave when the field is edited.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('preset', 'server answer', 'quota', ['quota', 'name', 'object']),
    check('clear', 'clear on edit', true),
    choice('mode', 'mode', 'replace', ['replace', 'merge']),
    check('navigate', 'go to the first error', true),
  ],
  sources: validationSources(
    "{ validation: {} } // api.setErrors([{ path: 'spec.replicas', message: 'Exceeds quota' }])",
  ),
  async render(target, values) {
    const { api } = await renderValidationGrid(target, {
      value: { spec: { replicas: 3 }, name: 'web' },
      descriptors: {},
      options: {
        validation: { summary: { enabled: true, showWhen: 'hasErrors' } },
      },
    });
    await api.expandPath('spec');
    addButton(target, 'Simulate server save', () =>
      api.setErrors(ANSWERS[String(values['preset'])]!, {
        clearOnEdit: Boolean(values['clear']),
        mode: values['mode'] as 'merge',
        focusFirst: Boolean(values['navigate']),
      }),
    );
  },
};

export default example;
