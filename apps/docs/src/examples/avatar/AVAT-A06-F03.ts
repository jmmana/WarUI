import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F03',
    title: 'High contrast theme',
    description: 'High contrast increases the avatar outline and focus ring while preserving system contrast preferences.',
    expectedBehavior: 'The avatar uses stronger boundaries and remains visible in forced-colors mode.',
    controls: [],
    render(target) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      avatar.setAttribute('theme', 'high-contrast');
      target.append(avatar);
    },
  },
  [['theme', 'high-contrast']],
);
