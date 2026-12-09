import { avatarThemeExample } from '../../lib/avatar-theme-example.js';
import { choice } from '../../lib/avatar-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F05',
    title: 'Stable styling parts',
    description:
      'The avatar exposes stable shadow parts for styling its frame, image, initials, status and badge.',
    expectedBehavior:
      'Choose a part and rule; the matching element updates from the host stylesheet.',
    controls: [
      choice('part', 'Part', 'avatar', [
        'avatar',
        'frame',
        'initials',
        'status',
        'badge',
      ]),
      choice('style', 'Style', 'outline', ['outline', 'round', 'shadow']),
    ],
    api: [
      {
        kind: 'CSS part',
        name: '::part(frame)',
        type: 'stable part name',
        description: 'Style the avatar frame from outside its shadow root.',
      },
      {
        kind: 'CSS part',
        name: '::part(initials)',
        type: 'stable part name',
        description: 'Style the initials fallback.',
      },
    ],
    render(target, values) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      avatar.setAttribute('status', 'online');
      avatar.setAttribute('badge', '5');
      const style = target.ownerDocument.createElement('style');
      const partName = String(values.part ?? 'avatar');
      const rules: Record<string, string> = {
        outline: 'outline: 2px solid currentColor;',
        round: 'border-radius: var(--war-radius-lg);',
        shadow: 'box-shadow: var(--war-shadow-md);',
      };
      style.textContent = `war-avatar::part(${partName}) { ${rules[String(values.style ?? 'outline')] ?? rules.outline} }`;
      target.append(style, avatar);
    },
  },
  [
    ['status', 'online'],
    ['badge', '5'],
  ],
);
