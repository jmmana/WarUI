import { choice } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F09',
    title: 'Typography and tabular figures',
    description: 'Typography tokens control font family, weight and scale; numeric data uses tabular figures.',
    expectedBehavior: 'Change the font scale and compare aligned numeric badges.',
    controls: [choice('font-scale', 'Font scale', 'md', ['sm', 'md', 'lg']), choice('font-family', 'Font family', 'var(--war-font-family)', ['var(--war-font-family)', 'system-ui', 'serif'])],
    api: [{ kind: 'attribute', name: 'font-scale', type: 'sm | md | lg', description: 'Scales initials and avatar typography.' }, { kind: 'CSS custom property', name: '--war-avatar-numeric', type: 'font-variant-numeric', description: 'Defaults to tabular figures for aligned values.' }],
    render(target, values) {
      const row = target.ownerDocument.createElement('div');
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-md)';
      for (const count of ['8', '12', '104']) {
        const avatar = target.ownerDocument.createElement('war-avatar');
        avatar.setAttribute('name', 'Ada Lovelace');
        avatar.setAttribute('badge', count);
        avatar.setAttribute('font-scale', String(values['font-scale'] ?? 'md'));
        avatar.style.setProperty('--war-avatar-font-family', String(values['font-family'] ?? 'var(--war-font-family)'));
        row.append(avatar);
      }
      target.append(row);
    },
  },
  [['font-scale', 'md'], ['badge', '8']],
);
