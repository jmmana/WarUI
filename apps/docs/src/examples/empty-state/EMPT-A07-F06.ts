import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A07-F06',
  'Numbering systems',
  'Change digits while the underlying filter count stays numeric.',
  choice('numbering-system', 'Digits', 'arab', ['latn', 'arab', 'deva']),
  { type: 'no-results', 'filter-count': '1234' },
);
