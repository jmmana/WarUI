import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-avatar',
  names: {
    html: 'war-avatar',
    react: 'WarAvatar',
    angular: 'war-avatar-angular',
    vue: 'WarAvatar',
    blazor: 'WarAvatar',
  },
});

export { check, choice };
export const avatarSource = source;
export const avatarExample = example;
export const avatar = create;

/** Wraps avatars in a wrapping row with room for rings and overlays. */
export function row(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.flexWrap = 'wrap';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-xl)';
  box.style.padding = 'var(--war-space-md)';
  box.append(...children);
  return box;
}
