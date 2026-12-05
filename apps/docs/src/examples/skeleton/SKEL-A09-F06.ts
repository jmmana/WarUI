import type { WarSkeleton } from '@warlockcode/warui';
import {
  action,
  check,
  choice,
  num,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F06',
    title: 'Ergonomic test driver',
    description:
      'Runs a simulated suite with createSkeletonDriver against a live skeleton.',
    expectedBehavior:
      'The driver verifies loading, variant, line count and aria-busy without internal selectors.',
    controls: [],
    async render(target, values) {
      const doc = target.ownerDocument;
      const { createSkeletonDriver } = await import('@warlockcode/warui');
      const el = skeleton(
        doc,
        [
          ['variant', 'card'],
          ['lines', '4'],
        ],
        profile(doc),
      );
      el.loading = true;
      const out = readout(doc, 'Click "Run Simulated Driver Test Suite"');
      out.style.whiteSpace = 'pre';
      target.append(
        stack(
          doc,
          el,
          out,
          action(doc, 'Run Simulated Driver Test Suite', async () => {
            const driver = createSkeletonDriver(el);
            await driver.setLoading(true);
            const checks: [string, boolean][] = [
              ['isLoading() is true', driver.isLoading()],
              ['getVariant() is card', driver.getVariant() === 'card'],
              ['getLineCount() is 4', driver.getLineCount() === 4],
              ['isAriaBusy() is true', driver.isAriaBusy()],
            ];
            await driver.setLoading(false);
            checks.push([
              'loaded: isAriaBusy() is false',
              !driver.isAriaBusy(),
            ]);
            out.textContent = checks
              .map(([name, ok]) => `${ok ? 'PASS' : 'FAIL'} ${name}`)
              .join('\n');
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['lines', '4'],
    ]),
);
