import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A07-F03',
  'Locale number formatting',
  'Switch locale and compare grouping and decimal marks for the same metric.',
  choice('locale', 'Locale', 'es-CO', ['es-CO', 'en-US', 'de-DE']),
  { title: 'Localized number', metric: '12345.6' },
);
