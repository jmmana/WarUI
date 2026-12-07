import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A13-F03',
  title: 'Accessible name',
  description: 'The name comes from label, aria-label or aria-labelledby.',
  attributes: [['aria-label', 'Favourite fruit']],
});
