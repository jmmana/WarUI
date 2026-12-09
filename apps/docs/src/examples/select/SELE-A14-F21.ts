import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F21',
  'Accessible position semantics in virtual lists',
  'Each rendered row states its position among all options.',
  {
    attributes: [['virtual', true]],
    options: many,
    state: (el) => {
      const row = el.shadowRoot?.querySelector('[role=option]');
      return row
        ? `first rendered: ${row.getAttribute('aria-posinset')} of ${row.getAttribute('aria-setsize')}`
        : 'open the list';
    },
    events: [],
  },
);
