import { choice } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F09',
    title: 'Typography and tabular figures',
    description: 'Typography tokens control font family, weight and scale; numeric data uses tabular figures.',
    expectedBehavior: 'Change the font scale and compare aligned numeric badges.',
    controls: [choice('font-scale', 'Font scale', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const row = target.ownerDocument.createElement('div');
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-md)';
      for (const count of ['8', '12', '104']) {
        const avatar = target.ownerDocument.createElement('war-avatar');
        avatar.setAttribute('name', 'Ada Lovelace');
        avatar.setAttribute('badge', count);
        avatar.setAttribute('font-scale', String(values['font-scale'] ?? 'md'));
        row.append(avatar);
      }
      target.append(row);
    },
  },
  [['font-scale', 'md'], ['badge', '8']],
);
