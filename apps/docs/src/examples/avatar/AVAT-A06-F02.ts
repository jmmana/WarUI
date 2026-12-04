import { choice } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F02',
    title: 'Light, dark and automatic themes',
    description: 'The avatar supports explicit light and dark themes, plus automatic system theme selection.',
    expectedBehavior: 'Switch the theme selector; auto follows the operating system color preference.',
    controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
    api: [{ kind: 'attribute', name: 'theme', type: 'auto | light | dark', description: 'Choose a local theme or inherit the system and nearest theme scope.' }],
    render(target, values) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      avatar.setAttribute('theme', String(values.theme ?? 'auto'));
      target.append(avatar);
    },
  },
  [['theme', 'auto']],
);
