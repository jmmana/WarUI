import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A06-F05',
  'Exposed parts',
  'Use the title part to emphasize the heading from the host stylesheet.',
  {
    name: 'emphasize',
    label: 'Emphasize heading',
    type: 'checkbox',
    default: true,
  },
  { type: 'first-use' },
  '',
  (element, value) => {
    if (value !== true) return;
    const style = element.ownerDocument.createElement('style');
    style.textContent = 'war-empty-state::part(title) { font-style: italic; }';
    void (
      element as import('@warlockcode/warui').WarEmptyState
    ).updateComplete.then(() => {
      if (element.isConnected) element.before(style);
    });
  },
);
