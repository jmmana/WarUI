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
    featureId: 'SKEL-A05-F08',
    title: 'Accessible loading label',
    description:
      'Edit the label and toggle loading; the label is exposed only while loading.',
    expectedBehavior:
      'The label gives screen readers context while loading and is removed once loaded.',
    controls: [
      {
        name: 'label',
        label: 'Loading label',
        type: 'text',
        default: 'Loading profile',
      },
      check('loading', 'Loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['lines', '3']], profile(doc));
      el.loadingLabel = String(values.label);
      el.loading = values.loading === true;
      const out = readout(doc);
      void el.updateComplete.then(() => {
        const label = el.shadowRoot?.querySelector('[part~="label"]');
        out.textContent = `label: ${label?.textContent?.trim() ?? '(none)'}`;
      });
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['loading-label', 'Loading profile'],
    ]),
);
