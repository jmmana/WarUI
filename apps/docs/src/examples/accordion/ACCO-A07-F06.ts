import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F06',
  title: 'Localizable built-in strings',
  expected:
    'Selecting a locale replaces all built-in strings at once. A per-instance override takes precedence over the bundle. The empty and loading states show localized text.',
  controls: [],
});
