import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  samplePicture,
} from '../../lib/avatar-example.js';

type DemoAvatar = HTMLElement & {
  resolver?: (identity: string) => Promise<string>;
};

export default avatarExample(
  {
    featureId: 'AVAT-A01-F05',
    title: 'Loading placeholder',
    description:
      'A skeleton or blurred preview shows while the image loads, then the picture fades in. Motion follows the reduced-motion preference.',
    expectedBehavior:
      'After the chosen delay of simulated loading the picture replaces the placeholder with a fade; with reduced motion there is no fade or pulse.',
    controls: [
      {
        name: 'delay',
        label: 'Simulated load time (ms)',
        type: 'number',
        default: 1500,
        min: 0,
        max: 5000,
      },
      choice('placeholder', 'Placeholder', 'skeleton', [
        'skeleton',
        'blur',
        'none',
      ]),
    ],
    render(target, { delay, placeholder }) {
      const element = avatar(target.ownerDocument, '', [
        ['identity', 'ada'],
        ['alt', 'Ada Lovelace'],
        ['placeholder', String(placeholder)],
        ['placeholder-delay', '0'],
      ]) as DemoAvatar;
      // A host resolver simulates a slow load without any network call.
      element.resolver = () =>
        new Promise((resolve) => {
          setTimeout(() => resolve(samplePicture()), Number(delay));
        });
      target.append(element);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['src', 'https://example.com/ada.jpg'],
      ['alt', 'Ada Lovelace'],
      ['placeholder', 'skeleton'],
    ]),
);
