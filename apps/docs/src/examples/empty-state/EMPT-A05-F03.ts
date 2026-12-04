import { emptyStateExample } from '../../lib/empty-state-example.js';
import { check } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F03',
  'Focus management',
  'Focus the Create item button and change the message from its action. The focus indicator and tracker move to the replacement message.',
  check('replace-message', 'Replace the message on activation', true),
  { type: 'first-use' },
  '',
  (element, value, result) => {
    element.addEventListener('focusin', () => {
      const active = element.shadowRoot?.activeElement;
      result.textContent =
        active?.getAttribute('aria-label') ??
        active?.textContent?.trim() ??
        'Focus entered';
    });
    element.addEventListener('war-action', () => {
      if (value) element.type = 'completed';
      void element.updateComplete.then(() => {
        const active = element.shadowRoot?.activeElement;
        result.textContent =
          active?.getAttribute('aria-label') ??
          active?.textContent?.trim() ??
          'No control focused';
      });
    });
  },
);
