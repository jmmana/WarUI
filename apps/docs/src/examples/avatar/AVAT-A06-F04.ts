import { choice } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F04',
    title: 'Independent density and size',
    description: 'Density controls spacing while the size attribute independently controls avatar dimensions.',
    expectedBehavior: 'Change either control; the other setting remains unchanged.',
    controls: [choice('density', 'Density', 'comfortable', ['compact', 'comfortable', 'spacious']), choice('size', 'Size', 'md', ['sm', 'md', 'lg', 'xl'])],
    api: [{ kind: 'attribute', name: 'density', type: 'compact | comfortable | spacious', description: 'Controls spacing and may inherit from data-war-density.' }, { kind: 'attribute', name: 'size', type: 'xs | sm | md | lg | xl', description: 'Controls avatar dimensions independently of density.' }],
    render(target, values) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      avatar.setAttribute('density', String(values.density ?? 'comfortable'));
      avatar.setAttribute('size', String(values.size ?? 'md'));
      target.append(avatar);
    },
  },
  [['density', 'comfortable'], ['size', 'md']],
);
