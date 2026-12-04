import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A07-F09',
  'Localized currency and units',
  'Select a currency to see the symbol and amount formatted for the locale.',
  choice('currency', 'Currency', 'COP', ['COP', 'USD', 'EUR']),
  { title: 'Amount', locale: 'es-CO', metric: '12345.67' },
);
