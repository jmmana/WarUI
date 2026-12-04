import { avatarThemeExample } from '../../lib/avatar-theme-example.js';
import { choice } from '../../lib/avatar-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F01',
    title: 'Theme tokens and defaults',
    description: 'Avatar styling reads design tokens through the cascade and keeps component defaults overridable.',
    expectedBehavior: 'Change the inherited surface tokens to see the avatar update without inline forced values.',
    controls: [choice('background', 'Background token', 'var(--war-color-border-subtle)', ['var(--war-color-border-subtle)', 'var(--war-color-primary)', 'var(--war-color-success)'])],
    api: [{ kind: 'CSS custom property', name: '--war-avatar-background', type: 'CSS color', description: 'Background token cascades from the page or a local theme scope.' }],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.setProperty('--war-avatar-background', String(values.background ?? 'var(--war-color-border-subtle)'));
      const avatar = doc.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      box.append(avatar);
      target.append(box);
    },
  },
  [],
);
