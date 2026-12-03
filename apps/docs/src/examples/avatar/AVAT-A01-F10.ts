import {
  avatar,
  avatarExample,
  avatarSource,
} from '../../lib/avatar-example.js';

/** Wide picture whose subject sits on the right, so the focal point matters. */
const WIDE_PICTURE = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100">` +
    `<rect width="300" height="100" fill="lightgray"/>` +
    `<circle cx="240" cy="50" r="30" fill="slategray"/>` +
    `<circle cx="60" cy="50" r="12" fill="gray"/></svg>`,
)}`;

export default avatarExample(
  {
    featureId: 'AVAT-A01-F10',
    title: 'Image cropping and focal point',
    description:
      'The focal point keeps the important part of a wide or tall picture inside the frame. Values are percentages.',
    expectedBehavior:
      'Moving the horizontal slider pans the wide picture; values outside 0–100 are clamped.',
    controls: [
      { name: 'x', label: 'Horizontal %', type: 'number', default: 80, min: 0, max: 100 },
      { name: 'y', label: 'Vertical %', type: 'number', default: 50, min: 0, max: 100 },
    ],
    render(target, { x, y }) {
      target.append(
        avatar(target.ownerDocument, '', [
          ['src', WIDE_PICTURE],
          ['alt', 'Wide picture'],
          ['focal-point', `${Number(x)}% ${Number(y)}%`],
        ]),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['src', 'https://example.com/wide.jpg'],
      ['alt', 'Ada Lovelace'],
      ['focal-point', '80% 50%'],
    ]),
);
