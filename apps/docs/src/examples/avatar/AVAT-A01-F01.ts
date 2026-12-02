import {
  avatar,
  avatarExample,
  avatarSource,
  samplePicture,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A01-F01',
    title: 'Image source and alt text',
    description:
      'Shows a picture from a URL with required alternative text. The image covers the frame without distortion.',
    expectedBehavior:
      'The picture fills the circle, is announced as "Ada Lovelace", and an unsafe URL such as javascript: is never loaded.',
    controls: [
      { name: 'src', label: 'Source', type: 'text', default: 'sample' },
      { name: 'alt', label: 'Alt text', type: 'text', default: 'Ada Lovelace' },
    ],
    render(target, { src, alt }) {
      const value = String(src);
      target.append(
        avatar(target.ownerDocument, '', [
          ['src', value === 'sample' ? samplePicture() : value],
          ['alt', String(alt)],
        ]),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['src', 'https://example.com/ada.jpg'],
      ['alt', 'Ada Lovelace'],
    ]),
);
