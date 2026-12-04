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
    featureId: 'SKEL-A08-F07',
    title: 'Global configuration inheritance',
    description:
      'Two skeletons inside a war-ui-config provider; one inherits, one overrides the theme locally.',
    expectedBehavior:
      'Inheriting skeletons update at once while the explicit one keeps its own theme.',
    controls: [
      choice('theme', 'Global theme', 'light', ['light', 'dark']),
      choice('density', 'Global density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const config = doc.createElement('war-ui-config');
      config.setAttribute('theme', String(values.theme));
      config.setAttribute('density', String(values.density));
      const inherits = skeleton(doc, [
        ['loading', true],
        ['lines', '3'],
      ]);
      const local = skeleton(doc, [
        ['loading', true],
        ['lines', '3'],
        ['theme', 'light'],
      ]);
      config.append(inherits, local);
      const out = readout(doc);
      void Promise.all([inherits.updateComplete, local.updateComplete]).then(
        () => {
          out.textContent = `inherits: ${inherits.resolvedTheme}/${inherits.resolvedDensity}; local: ${local.resolvedTheme}/${local.resolvedDensity}`;
        },
      );
      target.append(stack(doc, config, out));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['lines', '3'],
    ]),
);
