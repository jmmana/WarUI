import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F07',
  'Keyboard navigation across unrendered options',
  'End and PageDown reach rows that were not rendered yet.',
  {
    attributes: [['virtual', true]],
    options: many,
    state: (el) =>
      `rows in the DOM: ${el.shadowRoot?.querySelectorAll('[role=option]').length ?? 0} of ${(el.options as unknown[]).length}`,
  },
);
