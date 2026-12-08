import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F02',
  'Automatic virtualization threshold',
  'Virtualisation starts on its own above 200 options.',
  {
    attributes: [['virtual-threshold', '200']],
    options: many,
    state: (el) =>
      `rows in the DOM: ${el.shadowRoot?.querySelectorAll('[role=option]').length ?? 0} of ${(el.options as unknown[]).length}`,
    actions: {
      'Short list': (el) => (el.options = many.slice(0, 20)),
      'Long list': (el) => (el.options = many),
    },
  },
);
