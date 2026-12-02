import { emptyStateExample } from '../../lib/empty-state-example.js';
import { check } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F01',
  'Role and accessible name',
  'Toggle the explicit label to compare it with the title fallback. The linked description includes the illustration and action.',
  check('explicit', 'Use explicit label', true),
  { type: 'first-use', 'aria-label': 'Project onboarding' },
  '<img slot="image" alt="An empty project folder">',
  (element, value, result) => {
    if (!value) element.removeAttribute('aria-label');
    void element.updateComplete.then(() => {
      const region = element.shadowRoot?.querySelector('[role=region]');
      result.textContent = `Name: ${region?.getAttribute('aria-label') ?? ''}. Description: ${element.describe()}`;
    });
  },
);
