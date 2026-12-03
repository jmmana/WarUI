import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A01-F11',
  'Offline state',
  'Reconnect to emit a retry action.',
  { name: 'online', label: 'Connected', type: 'checkbox', default: false },
  { type: 'offline', illustration: 'offline' },
  '',
  (element, value) => {
    const state = element as import('@warlockcode/warui').WarEmptyState;
    state.online = false;
    void state.updateComplete.then(() => {
      state.online = value === true;
    });
  },
);
