import { emptyStateExample } from '../../lib/empty-state-example.js';
import { check } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F07',
  'Pointer-free alternatives',
  'Disable pointer interaction in the preview, then use Tab and Enter to reach every action, including native file selection.',
  check('disable-pointer', 'Disable pointer in the preview', true),
  { type: 'first-use', 'import-enabled': '' },
  '',
  (element, value, result) => {
    if (value) element.style.pointerEvents = 'none';
    result.textContent = element.keyboardAlternatives.import;
    element.addEventListener('war-action', ({ detail }) => {
      result.textContent = [
        detail.action,
        element.keyboardAlternatives.import,
      ].join('. ');
    });
  },
);
