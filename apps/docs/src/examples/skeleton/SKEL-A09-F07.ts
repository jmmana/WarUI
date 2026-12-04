import {
  action,
  choice,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';
import { auditSkeleton } from '../../lib/skeleton-a09.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F07',
    title: 'Accessibility audit across states and themes',
    description:
      'Checks the skeleton accessibility contract in loading and loaded states, light and dark. The release pipeline runs axe-core on the same states.',
    expectedBehavior:
      'Every state passes the checks with 0 violations.',
    controls: [
      choice('preset', 'state preset', 'Loading Light', [
        'Loading Light',
        'Loading Dark',
        'Loaded Content',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const preset = String(values.preset);
      const loading = preset !== 'Loaded Content';
      const region = doc.createElement('div');
      region.setAttribute('data-theme', preset === 'Loading Dark' ? 'dark' : 'light');
      region.style.padding = 'var(--war-space-sm)';
      region.style.background = 'var(--war-color-surface)';
      const el = skeleton(doc, [['variant', 'card']], profile(doc));
      el.loading = loading;
      region.append(el);
      const result = readout(doc, 'Run the audit to see the result.');
      result.setAttribute('role', 'status');
      target.append(
        stack(
          doc,
          region,
          action(doc, 'Run Accessibility Audit', async () => {
            await el.updateComplete;
            const problems = auditSkeleton(el, loading);
            result.textContent = `${preset}: ${problems.length} violations${problems.length ? ` (${problems.join('; ')})` : ''}`;
          }),
          result,
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '<article>Content</article>', [
      ['variant', 'card'],
      ['loading', true],
    ]),
);
