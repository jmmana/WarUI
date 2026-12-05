import { avatarThemeExample } from '../../lib/avatar-theme-example.js';
import { choice } from '../../lib/avatar-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F03',
    title: 'High contrast theme',
    description: 'High contrast increases the avatar outline and focus ring while preserving system contrast preferences.',
    expectedBehavior: 'Switch theme to compare normal and stronger boundaries; forced-colors remains system controlled.',
    controls: [choice('theme', 'Theme', 'high-contrast', ['light', 'dark', 'high-contrast'])],
    api: [{ kind: 'attribute', name: 'theme', type: 'high-contrast', description: 'Use stronger borders and focus indicators independently of the system color scheme.' }],
    render(target, values) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      avatar.setAttribute('theme', String(values.theme ?? 'high-contrast'));
      target.append(avatar);
    },
  },
  [['theme', 'high-contrast']],
);
