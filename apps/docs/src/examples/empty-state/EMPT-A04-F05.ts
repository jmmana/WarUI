import type { WarEmptyState } from '@warlockcode/warui';
import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

const state = (element: HTMLElement) => element as WarEmptyState;

export default emptyStateExample(
  'EMPT-A04-F05',
  'Audience presets',
  'Choose which host-defined audience wording is displayed.',
  choice('audience', 'Audience', 'member', ['member', 'administrator']),
  {},
  '',
  (el, value) => {
    state(el).audiencePresets = {
      member: { title: 'No shared work' },
      administrator: { title: 'Invite a team member' },
    };
    state(el).audience = String(value);
  },
);
