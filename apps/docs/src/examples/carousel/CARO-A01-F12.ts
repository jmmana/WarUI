import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F12',
  'Scroll containment policy (containScroll: trimSnaps vs. keepSnaps)',
  'trimSnaps stops before empty space appears; keepSnaps keeps every group start.',
  {
    setup: async ({ s, log, button }) => {
      s.slidesPerView = 3;
      s.slidesPerGroup = 2;
      for (const policy of ['trimSnaps', 'keepSnaps'] as const)
        button(policy, async () => {
          s.containScroll = policy;
          await s.updateComplete;
          log(
            `${policy}: snaps ${s
              .getSnaps()
              .map((i) => i + 1)
              .join(', ')}`,
          );
        });
    },
    code: "s.slidesPerView = 3;\ns.slidesPerGroup = 2;\nfor (const policy of ['trimSnaps', 'keepSnaps'] as const) button(policy, async () => {\n  s.containScroll = policy;\n  await s.updateComplete;\n  log(`${policy}: snaps ${s.getSnaps().map((i) => i + 1).join(', ')}`);\n});",
  },
);
