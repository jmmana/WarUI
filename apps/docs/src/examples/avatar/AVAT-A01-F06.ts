import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  samplePicture,
} from '../../lib/avatar-example.js';

const DENSITIES: Record<string, readonly number[]> = {
  '1x': [1],
  '1x, 2x': [1, 2],
  '1x, 2x, 3x': [1, 2, 3],
};

export default avatarExample(
  {
    featureId: 'AVAT-A01-F06',
    title: 'Responsive and high-density images',
    description:
      'Several candidates for different pixel densities keep the avatar sharp; the browser picks one.',
    expectedBehavior:
      'The label drawn on the picture shows which candidate the browser chose for this screen density.',
    controls: [
      choice('density', 'Candidates', '1x, 2x', Object.keys(DENSITIES)),
    ],
    render(target, { density }) {
      const steps = DENSITIES[String(density)] ?? [1];
      const srcset = steps
        .map((step) => `${samplePicture(`${step}x`)} ${step}x`)
        .join(', ');
      target.append(
        avatar(target.ownerDocument, '', [
          ['src', samplePicture('1x')],
          ['srcset', srcset],
          ['sizes', '48px'],
          ['alt', 'Ada Lovelace'],
        ]),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['src', 'ada.jpg'],
      ['srcset', 'ada.jpg 1x, ada@2x.jpg 2x'],
      ['alt', 'Ada Lovelace'],
    ]),
);
