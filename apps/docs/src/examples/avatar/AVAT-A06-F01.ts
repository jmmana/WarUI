import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F01',
    title: 'Theme tokens and defaults',
    description: 'Avatar styling reads design tokens through the cascade and keeps component defaults overridable.',
    expectedBehavior: 'Change the inherited surface tokens to see the avatar update without inline forced values.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.setProperty('--war-color-border-subtle', 'slategray');
      box.style.setProperty('--war-color-on-surface', 'midnightblue');
      const avatar = doc.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      box.append(avatar);
      target.append(box);
    },
  },
  [],
);
