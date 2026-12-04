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
    featureId: 'SKEL-A05-F07',
    title: 'Focus kept when content replaces placeholders',
    description:
      'Focus the field, then complete the load; focus stays where it was.',
    expectedBehavior:
      'Content replaces the skeleton without focus jumps and the new control is focusable.',
    controls: [],
    render(target, values) {
      const doc = target.ownerDocument;
      const field = doc.createElement('input');
      field.setAttribute('aria-label', 'Search');
      const el = skeleton(doc, [['lines', '3']], profile(doc));
      el.loading = true;
      const out = readout(doc, 'Focus: none');
      target.append(
        stack(
          doc,
          field,
          el,
          out,
          action(doc, 'Complete Load', async () => {
            const kept = doc.activeElement === field;
            el.loading = false;
            await el.updateComplete;
            out.textContent = `Focus kept on field: ${kept && doc.activeElement === field}`;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['lines', '3'],
    ]),
);
