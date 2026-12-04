import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F05',
    title: 'Stable styling parts',
    description: 'The avatar exposes stable shadow parts for styling its frame, image, initials, status and badge.',
    expectedBehavior: 'Use ::part(frame), ::part(initials) and ::part(status) from a host stylesheet.',
    controls: [],
    render(target) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      avatar.setAttribute('status', 'online');
      avatar.setAttribute('badge', '5');
      const style = target.ownerDocument.createElement('style');
      style.textContent = 'war-avatar::part(frame) { outline: 2px solid teal; }';
      target.append(style, avatar);
    },
  },
  [['status', 'online'], ['badge', '5']],
);
