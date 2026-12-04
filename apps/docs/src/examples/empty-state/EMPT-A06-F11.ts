import { provideTheme } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F11',
  'Scoped theming and inheritance',
  'The empty state follows the nearest themed region, not the page.',
  choice('region', 'Region theme', 'dark', ['light', 'dark', 'high-contrast']),
  { type: 'first-use' },
  '',
  (element, value, result) => {
    const region = element.ownerDocument.createElement('div');
    provideTheme(region, String(value));
    queueMicrotask(() => {
      region.append(element);
      result.setAttribute('role', 'status');
      result.textContent = `Resolved theme: ${element.resolvedTheme ?? 'none'}`;
    });
  },
);
