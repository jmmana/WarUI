import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F19',
  title: 'SSR and Hydration Safety',
  expected:
    'The server HTML contains the header buttons, the expanded panel content and stable ids. With JS disabled, the expanded panel is visible and the others are hidden. After hydration, the diff shows zero mismatches, CLS stays at 0 and the hydra',
  controls: [],
});
