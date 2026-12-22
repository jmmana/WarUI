import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A08-F02',
  title: 'Custom editor',
  description:
    'A function returns the node of the value cell and calls commit with the new value.',
  expectedBehavior:
    'Click a star: the change goes through the same event, history and validation as built-in editors.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.editors = { stars: ({ value, commit }) => myStarPicker(value, commit) };\ngrid.descriptors = { rating: { type: 'stars' } };",
  ),
  async render(target) {
    await renderPropertyGrid(target, {
      descriptors: { rating: { type: 'stars' } },
      editors: {
        stars: ({ value, label, readOnly, commit }) => {
          const group = target.ownerDocument.createElement('span');
          group.setAttribute('role', 'group');
          group.setAttribute('aria-label', label);
          for (let star = 1; star <= 5; star++) {
            const button = target.ownerDocument.createElement('button');
            button.type = 'button';
            button.textContent = star <= Number(value) ? '★' : '☆';
            button.setAttribute('aria-label', `${label}: ${star}`);
            button.disabled = readOnly;
            button.onclick = () => commit(star);
            group.append(button);
          }
          return group;
        },
      },
      value: { title: 'Review', rating: 3 },
    });
  },
};

export default example;
