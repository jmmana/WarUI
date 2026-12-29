import { html } from 'lit';
import {
  createChoice,
  createEditExample,
} from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F14',
  title: 'How errors show',
  description:
    'Inline, in a popover, with a template or only for screen readers.',
  expectedBehavior: 'Clear the name to see the message as chosen.',
  script: "tree.errorDisplay = 'popover';",
  controls: [
    createChoice('display', 'Error display', [
      'inline',
      'popover',
      'custom',
      'none',
    ]),
  ],
  properties: (values) => ({
    editRules: { required: true },
    errorDisplay: values.display as 'inline' | 'popover' | 'custom' | 'none',
    errorTemplate: ({ code, message }) => html`<b>${code}</b> ${message}`,
  }),
});
