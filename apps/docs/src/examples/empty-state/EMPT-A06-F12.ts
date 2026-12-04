import { exportTokens } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';
import { check } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A06-F12',
  'Token export and strict style policies',
  'Export lists every token as plain text; no inline styles are needed.',
  check('export', 'Export tokens', true),
  { type: 'first-use' },
  '',
  (_element, value, result) => {
    if (value !== true) return;
    const pre = result.ownerDocument.createElement('pre');
    pre.textContent = exportTokens().text;
    result.setAttribute('role', 'status');
    result.replaceChildren(pre);
  },
);
