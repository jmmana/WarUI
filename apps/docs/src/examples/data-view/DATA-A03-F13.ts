import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F13',
  title: 'Render hooks',
  expected:
    'Every rendered item is paired with a removed event, and the number of active attachments equals the number of rendered items.',
  controls: [check('log', 'Show hook log', true)],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    const active = new Set<unknown>();
    element.itemTemplate = (item) => html`${String(item.title)}`;
    element.itemRendered = ({ element: node, key }) => {
      active.add(key);
      node.dataset.attached = 'true';
    };
    element.itemRemoved = ({ key }) => {
      active.delete(key);
    };
    element.viewRendered = () => {
      if (values.log !== false)
        element.setAttribute('aria-description', `Active ${active.size}`);
    };
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      title: `Card ${id + 1}`,
    }));
  },
});
