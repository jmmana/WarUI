import type { WarSkeleton } from '@warlockcode/warui';
import {
  action,
  check,
  choice,
  eventLog,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';
import { a11ySummary, mediaMatches } from '../../lib/skeleton-a05.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A05-F12',
    title: 'Dev-mode accessibility warning',
    description:
      'Run the check on a skeleton whose placeholder slot holds a focusable button.',
    expectedBehavior:
      'The check lists the problem without throwing and costs nothing in production builds.',
    controls: [],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['loading', true]]);
      const bad = doc.createElement('button');
      bad.slot = 'placeholder';
      bad.textContent = 'Focusable placeholder';
      el.append(bad);
      const log = eventLog(doc);
      target.append(
        stack(
          doc,
          el,
          log.element,
          action(doc, 'Run A11y Check', async () => {
            await el.updateComplete;
            const problems = el.checkAccessibility();
            log.add(problems.length ? problems.join(' | ') : 'no problems');
          }),
          action(doc, 'Clear Log', () => log.element.replaceChildren()),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
