import {
  action,
  eventLog,
  profile,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
  wait,
} from '../../lib/skeleton-example.js';
import {
  CYPRESS_RECIPE,
  PLAYWRIGHT_RECIPE,
  readSkeleton,
  stepRecorder,
} from '../../lib/skeleton-a09.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F12',
    title: 'Playwright and Cypress recipes for skeleton workflows',
    description:
      'Runs the recipe steps against a live skeleton using only aria-busy and data-war-* hooks.',
    expectedBehavior:
      'Every step passes the deterministic loading and content assertions.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [], profile(doc));
      el.loading = true;
      const log = eventLog(doc);
      const recipes = doc.createElement('pre');
      recipes.textContent = `// Playwright\n${PLAYWRIGHT_RECIPE}\n\n// Cypress\n${CYPRESS_RECIPE}`;
      recipes.style.overflow = 'auto';
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Run E2E Recipe Demo', async () => {
            const { steps, expectEqual } = stepRecorder();
            el.loading = true;
            await el.updateComplete;
            expectEqual('aria-busy while loading', readSkeleton(el).busy, true);
            expectEqual('data-war-loading while loading', readSkeleton(el).loading, true);
            await wait(150);
            el.loading = false;
            await el.updateComplete;
            expectEqual('aria-busy after load', readSkeleton(el).busy, false);
            expectEqual(
              'content visible',
              el.shadowRoot?.querySelector('[part=content]:not([hidden])') !== null,
              true,
            );
            log.element.replaceChildren();
            for (const step of [...steps].reverse())
              log.add(`${step.pass ? 'PASS' : 'FAIL'} ${step.name}: ${step.detail}`);
          }),
          log.element,
          recipes,
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '<article>Content</article>', [['loading', true]]),
);
