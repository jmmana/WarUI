import { choice } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F08',
    title: 'Accessible and custom palettes',
    description: 'Built-in color scales and a caller-provided semantic palette determine stable avatar colors.',
    expectedBehavior: 'Choose a scale; the avatar uses the selected palette while retaining accessible token names.',
    controls: [choice('color-scale', 'Color scale', 'accessible', ['accessible', 'warm', 'cool', 'sequential', 'diverging'])],
    api: [{ kind: 'attribute', name: 'color-scale', type: 'WarAvatarColorScale', description: 'Selects an accessible built-in semantic palette.' }, { kind: 'property', name: 'palette', type: 'readonly string[]', description: 'Supplies a custom list of semantic token names.' }],
    render(target, values) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      avatar.setAttribute('color-scale', String(values['color-scale'] ?? 'accessible'));
      avatar.setAttribute('color-from-name', '');
      target.append(avatar);
    },
  },
  [['color-scale', 'accessible'], ['color-from-name', true]],
);
