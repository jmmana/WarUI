import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  samplePicture,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A01-F11',
    title: 'Cross-origin and referrer options',
    description:
      'Controls the cross-origin mode and the referrer policy of the image request. The defaults are safe: no crossorigin attribute and strict-origin-when-cross-origin.',
    expectedBehavior:
      'The chosen values are applied to the image element; invalid values fall back to the safe defaults.',
    controls: [
      choice('crossOrigin', 'Cross-origin', 'default', [
        'default',
        'anonymous',
        'use-credentials',
      ]),
      choice('referrerPolicy', 'Referrer policy', 'strict-origin-when-cross-origin', [
        'strict-origin-when-cross-origin',
        'no-referrer',
        'same-origin',
        'origin',
      ]),
    ],
    render(target, { crossOrigin, referrerPolicy }) {
      const attributes: Array<[string, string]> = [
        ['src', samplePicture()],
        ['alt', 'Ada Lovelace'],
        ['referrer-policy', String(referrerPolicy)],
      ];
      if (crossOrigin !== 'default')
        attributes.push(['cross-origin', String(crossOrigin)]);
      target.append(avatar(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['src', 'https://cdn.example.com/ada.jpg'],
      ['alt', 'Ada Lovelace'],
      ['cross-origin', 'anonymous'],
      ['referrer-policy', 'no-referrer'],
    ]),
);
