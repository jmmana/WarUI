import { choice } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F11',
    title: 'Scoped theme inheritance',
    description: 'A scoped theme can be inherited through nested component trees, including shadow roots.',
    expectedBehavior: 'Switch the wrapper theme; the avatar follows it without modifying document-level styles.',
    controls: [choice('theme', 'Container theme', 'dark', ['light', 'dark'])],
    api: [{ kind: 'theme scope', name: 'data-war-theme', type: 'light | dark | high-contrast', description: 'The nearest theme scope controls automatic avatars.' }],
    render(target, values) {
      const owner = target.ownerDocument.createElement('section');
      owner.setAttribute('data-war-theme', String(values.theme ?? 'dark'));
      owner.style.padding = 'var(--war-space-md)';
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      owner.append(avatar);
      target.append(owner);
    },
  },
  [],
);
