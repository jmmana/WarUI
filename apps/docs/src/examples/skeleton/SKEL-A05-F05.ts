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
    featureId: 'SKEL-A05-F05',
    title: 'Polite completion announcement',
    description:
      'Enable announce-complete, load the content and read the announcement log.',
    expectedBehavior:
      'A polite notice is announced only when loading finishes with announce-complete enabled.',
    controls: [check('announce', 'Announce complete', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['lines', '3']], profile(doc));
      el.announceComplete = values.announce === true;
      el.loading = true;
      const log = eventLog(doc);
      target.append(
        stack(
          doc,
          el,
          log.element,
          action(doc, 'Load Content', async () => {
            el.loading = false;
            await el.updateComplete;
            const region = el.shadowRoot?.querySelector(
              '[part~="announcement"]',
            );
            log.add(
              region?.textContent?.trim()
                ? `announced: ${region.textContent.trim()}`
                : 'silent',
            );
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['announce-complete', true],
    ]),
);
