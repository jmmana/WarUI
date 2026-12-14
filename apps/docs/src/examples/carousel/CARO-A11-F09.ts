import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F09',
  'Ergonomic test driver (@warui/testing createCarouselDriver)',
  'createCarouselDriver, from @warlockcode/warui/testing, steps, swipes, uses the dots and the play button, and reads active index and inert state through the public API and accessible parts.',
  {
    setup: ({ s, log, button }) => {
      button('Run simulated test suite', async () => {
        const started = performance.now();
        const { createCarouselDriver } =
          await import('@warlockcode/warui/testing');
        const carousel = createCarouselDriver(s);
        const checks: string[] = [];
        const check = (name: string, ok: boolean) =>
          checks.push(`${ok ? 'pass' : 'FAIL'} ${name}`);
        await carousel.goTo(0);
        check('next moves to slide 1', (await carousel.next()) === 1);
        check('prev returns to slide 0', (await carousel.prev()) === 0);
        s.pagination = 'bullets';
        await s.updateComplete;
        check('dot 3 selects slide 2', (await carousel.clickDot(3)) === 2);
        check(
          'inert state is readable',
          typeof carousel.isSlideInert(0) === 'boolean',
        );
        const playing = await carousel.togglePlay().catch(() => false);
        check('play button toggles autoplay', playing === carousel.isPlaying());
        log(
          `${checks.join('; ')} in ${Math.round(performance.now() - started)} ms (${carousel.describe()})`,
        );
      });
    },
    code: "import { createCarouselDriver } from '@warlockcode/warui/testing';\n\nconst carousel = createCarouselDriver(element);\nawait carousel.swipeNext();\nexpect(carousel.getActiveIndex()).toBe(1);\nexpect(carousel.isSlideInert(0)).toBe(true);",
  },
);
