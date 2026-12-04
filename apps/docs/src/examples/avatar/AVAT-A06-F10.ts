import { avatarThemeExample } from '../../lib/avatar-theme-example.js';
import { check } from '../../lib/avatar-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F10',
    title: 'Tooltip and empty slots',
    description: 'Custom tooltip and empty-state content can be supplied through named slots without changing the accessible name.',
    expectedBehavior: 'Toggle the custom content slots; defaults appear when a slot is empty.',
    controls: [check('custom-empty', 'Custom empty content', true), check('custom-tooltip', 'Custom tooltip content', true)],
    api: [{ kind: 'slot', name: 'empty', type: 'HTML content', description: 'Replaces the default empty fallback.' }, { kind: 'slot', name: 'tooltip', type: 'HTML content', description: 'Supplies custom tooltip markup without replacing the accessible name.' }],
    render(target, values) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('accessible-label', 'Ada profile');
      avatar.setAttribute('tooltip-text', 'Profile details');
      const empty = target.ownerDocument.createElement('span');
      empty.slot = 'empty';
      empty.textContent = 'No profile';
      const tooltip = target.ownerDocument.createElement('span');
      tooltip.slot = 'tooltip';
      tooltip.textContent = 'Open Ada profile';
      if (values['custom-empty'] === true) avatar.append(empty);
      if (values['custom-tooltip'] === true) avatar.append(tooltip);
      target.append(avatar);
    },
  },
  [['accessible-label', 'Ada profile'], ['tooltip-text', 'Profile details']],
  '<span slot="empty">No profile</span><span slot="tooltip">Open Ada profile</span>',
);
