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
    featureId: 'SKEL-A05-F11',
    title: 'Keyboard-accessible content reveal',
    description:
      'Finish loading, then press Tab into the revealed buttons and link.',
    expectedBehavior:
      'Revealed controls are focusable at once and nothing keeps them inert or hidden.',
    controls: [],
    render(target, values) {
      const doc = target.ownerDocument;
      const content = doc.createElement('div');
      const open = action(doc, 'Open', () => undefined);
      const link = doc.createElement('a');
      link.href = '#details';
      link.textContent = 'Details';
      content.append(open, link);
      const el = skeleton(doc, [['lines', '2']], content);
      el.loading = true;
      const out = readout(doc, 'inert: true');
      target.append(
        stack(
          doc,
          el,
          out,
          action(doc, 'Finish Loading', async () => {
            el.loading = false;
            await el.updateComplete;
            const wrapper = el.shadowRoot?.querySelector('[part~="content"]');
            out.textContent = `inert: ${wrapper?.hasAttribute('inert') ?? false}; aria-hidden on content: ${wrapper?.hasAttribute('aria-hidden') ?? false}`;
            open.focus();
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['lines', '2'],
    ]),
);
