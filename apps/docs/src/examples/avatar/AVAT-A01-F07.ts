import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  samplePicture,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A01-F07',
    title: 'Lazy loading',
    description:
      'Images below the fold load only when they come near the viewport, saving bandwidth in long lists.',
    expectedBehavior:
      'Avatars further down the scrolling list request their image when scrolled close; with Lazy off all load at once.',
    controls: [check('lazy', 'Lazy', true)],
    render(target, { lazy }) {
      const doc = target.ownerDocument;
      const list = doc.createElement('div');
      list.tabIndex = 0;
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', 'Scrollable avatar list');
      list.style.blockSize = '8rem';
      list.style.overflowY = 'auto';
      list.style.display = 'grid';
      list.style.gap = 'var(--war-space-md)';
      for (let index = 1; index <= 12; index += 1) {
        const attributes: Array<[string, string | true]> = [
          ['src', samplePicture(String(index))],
          ['alt', `Person ${index}`],
        ];
        if (lazy === true) attributes.push(['lazy', true]);
        list.append(avatar(doc, '', attributes));
      }
      target.append(list);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['src', 'https://example.com/ada.jpg'],
      ['alt', 'Ada Lovelace'],
      ['lazy', true],
    ]),
);
