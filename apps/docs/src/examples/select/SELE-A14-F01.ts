import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F01',
  'Basic virtual scrolling for large option lists',
  'Ten thousand options, only the visible rows rendered.',
  {
    attributes: [['virtual', true]],
    options: many,
    state: (el) =>
      `rows in the DOM: ${el.shadowRoot?.querySelectorAll('[role=option]').length ?? 0} of ${(el.options as unknown[]).length}`,
  },
);
