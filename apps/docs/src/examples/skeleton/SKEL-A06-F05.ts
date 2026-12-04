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
    featureId: 'SKEL-A06-F05',
    title: 'Shadow DOM style isolation',
    description:
      'Turn on aggressive host CSS and compare it with an untouched skeleton.',
    expectedBehavior:
      'Both skeletons keep their shapes and proportions despite the host rules.',
    controls: [check('hostile', 'Aggressive host CSS', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const make = (hostile: boolean) => {
        const el = skeleton(doc, [
          ['loading', true],
          ['lines', '3'],
        ]);
        if (hostile)
          el.style.cssText =
            'all: unset; display: block; background: red; border: 4px solid red';
        return el;
      };
      const out = readout(doc);
      const a = make(values.hostile === true);
      const b = make(false);
      void Promise.all([a.updateComplete, b.updateComplete]).then(() => {
        out.textContent = `placeholder lines: ${a.getPlaceholderCount()} vs ${b.getPlaceholderCount()}`;
      });
      target.append(stack(doc, a, b, out));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['lines', '3'],
    ]),
);
