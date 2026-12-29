import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addButton,
  check,
  field,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F17',
  title: 'summary navigation',
  description: 'Summary items move the focus to their field.',
  expectedBehavior:
    'An item opens its category and focuses the field; Alt+Shift+N goes to the next error.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    check('editor', 'open the editor', true),
    check('focus', 'focus summary on failed save', true),
    field('next', 'next error shortcut', 'Alt+Shift+N'),
  ],
  sources: validationSources(
    "{ validation: { summary: { enabled: true, focusOnSubmit: true }, nextErrorShortcut: 'Alt+Shift+N' } }",
  ),
  async render(target, values) {
    const value = {
      name: '',
      owner: '',
      port: 70000,
      host: 'Web',
      replicas: 0,
      note: 'ok',
    };
    const network = { category: 'Network' };
    const { api } = await renderValidationGrid(target, {
      value,
      descriptors: {
        name: { category: 'General', validation: { required: true } },
        owner: { category: 'General', validation: { required: true } },
        port: { ...network, validation: { max: 65535 } },
        host: { ...network, validation: { pattern: '^[a-z]+$' } },
        replicas: {
          category: 'Scale',
          validation: { min: 1, severity: { min: 'warning' } },
        },
      },
      options: {
        validation: {
          nextErrorShortcut: String(values['next']),
          summary: {
            enabled: true,
            openEditorOnNavigate: Boolean(values['editor']),
            focusOnSubmit: Boolean(values['focus']),
          },
        },
      },
    });
    await api.collapsePath('category:Network');
    addButton(target, 'Save', () => api.validate());
    addButton(target, 'Previous error', () => api.focusPreviousError());
    addButton(target, 'Next error', () => api.focusNextError());
  },
};

export default example;
