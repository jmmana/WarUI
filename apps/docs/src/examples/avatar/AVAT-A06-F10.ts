import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F10',
    title: 'Tooltip and empty slots',
    description: 'Custom tooltip and empty-state content can be supplied through named slots without changing the accessible name.',
    expectedBehavior: 'The fallback slot and tooltip content are replaced by the supplied elements.',
    controls: [],
    render(target) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('accessible-label', 'Ada profile');
      avatar.setAttribute('tooltip-text', 'Profile details');
      const empty = target.ownerDocument.createElement('span');
      empty.slot = 'empty';
      empty.textContent = 'No profile';
      const tooltip = target.ownerDocument.createElement('span');
      tooltip.slot = 'tooltip';
      tooltip.textContent = 'Open Ada profile';
      avatar.append(empty, tooltip);
      target.append(avatar);
    },
  },
  [['accessible-label', 'Ada profile'], ['tooltip-text', 'Profile details']],
  '<span slot="empty">No profile</span><span slot="tooltip">Open Ada profile</span>',
);
