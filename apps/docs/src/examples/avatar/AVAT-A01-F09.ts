import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  eventLog,
  samplePicture,
} from '../../lib/avatar-example.js';

type DemoAvatar = HTMLElement & {
  resolver?: (identity: string) => Promise<string | null>;
};

export default avatarExample(
  {
    featureId: 'AVAT-A01-F09',
    title: 'Gravatar-style provider hook',
    description:
      'The host supplies a function that turns an email or id into an image URL. WarUI makes no network call and caches the result; privacy stays with the host.',
    expectedBehavior:
      'The "fast" resolver shows the picture, "slow" shows the placeholder first, "none" shows the fallback and "error" shows the fallback and logs war-error.',
    controls: [
      choice('resolver', 'Resolver', 'fast', ['fast', 'slow', 'none', 'error']),
    ],
    render(target, { resolver }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['identity', 'ada@example.com'],
        ['name', 'Ada Lovelace'],
        ['placeholder-delay', '0'],
      ]) as DemoAvatar;
      const mode = String(resolver);
      element.resolver = (identity) =>
        new Promise((resolve, reject) => {
          const done = () => {
            if (mode === 'error') reject(new Error(`No picture for ${identity}`));
            else resolve(mode === 'none' ? null : samplePicture());
          };
          if (mode === 'slow') setTimeout(done, 1500);
          else done();
        });
      target.append(
        element,
        eventLog(doc, element, ['war-load', 'war-error', 'war-fallback']),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['identity', 'ada@example.com'],
      ['name', 'Ada Lovelace'],
    ]),
);
