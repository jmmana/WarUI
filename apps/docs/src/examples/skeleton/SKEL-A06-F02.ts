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
    featureId: 'SKEL-A06-F02',
    title: 'Auto, light, dark and high-contrast themes',
    description: 'Switch the theme and animation of a card skeleton.',
    expectedBehavior:
      'Colours and animation adapt in every theme without changing the layout size.',
    controls: [
      choice('theme', 'Theme', 'auto', [
        'auto',
        'light',
        'dark',
        'high-contrast',
      ]),
      choice('animation', 'Animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      el.theme = values.theme as WarSkeleton['theme'];
      el.animation = values.animation as WarSkeleton['animation'];
      const out = readout(doc);
      void el.updateComplete.then(() => {
        out.textContent = `resolved theme: ${el.resolvedTheme}`;
      });
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['theme', 'dark'],
      ['variant', 'card'],
    ]),
);
