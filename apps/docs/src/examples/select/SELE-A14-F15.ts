import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F15',
  'Lazy templates',
  'Nothing is built for the list until the select first opens.',
  {
    options: numbered,
    attributes: [['lazy-templates', true]],
    state: (el) =>
      'Rows built: ' +
      String(el.shadowRoot?.querySelectorAll('[role=option]').length ?? 0),
  },
);
