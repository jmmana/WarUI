import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F11',
    title: 'Image and avatar content',
    description:
      'image shows a picture in place of an icon. The label is its text alternative (the img itself is decorative), only http(s), relative and data:image URLs are accepted, and a broken image falls back to the icon.',
    expectedBehavior:
      'The avatar fills the circular button; a broken or unsafe URL shows the icon instead.',
    controls: [choice('src', 'Image', 'ok', ['ok', 'broken', 'unsafe'])],
    render(target, { src }) {
      const doc = target.ownerDocument;
      const avatar =
        'data:image/svg+xml,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#4f46e5"/><circle cx="16" cy="12" r="6" fill="#fff"/></svg>',
        );
      const url =
        src === 'ok'
          ? avatar
          : src === 'broken'
            ? '/does-not-exist.png'
            : 'javascript:alert(1)';
      target.append(
        row(
          doc,
          iconButton(doc, 'Open profile', [
            ['image', url],
            ['icon', 'search'],
            ['shape', 'circle'],
            ['size', 'lg'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Open profile'],
      ['image', '/avatar.png'],
      ['shape', 'circle'],
    ]),
);
