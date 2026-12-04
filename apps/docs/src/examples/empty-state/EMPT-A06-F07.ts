import { createTheme } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F07',
  'Brand theming kit',
  'Pick a brand colour; a full theme is applied and its contrast results are announced.',
  choice('brand', 'Brand colour', '#2563eb', [
    '#2563eb',
    '#d946ef',
    '#fde047',
    '#0f172a',
    'not-a-colour',
  ]),
  { type: 'first-use' },
  '',
  (element, value, result) => {
    const theme = createTheme({ color: String(value), radius: '1rem' });
    for (const [name, token] of Object.entries(theme.tokens))
      element.style.setProperty(name, token);
    result.setAttribute('role', 'status');
    result.textContent = theme.failing.length
      ? `Failing: ${theme.failing.join(', ')}`
      : `All ${theme.contrast.length} contrast checks pass`;
  },
);
