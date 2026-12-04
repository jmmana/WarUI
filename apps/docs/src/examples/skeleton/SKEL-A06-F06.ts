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
    featureId: 'SKEL-A06-F06',
    title: 'Custom colour tinting',
    description: 'Pick a colour preset; base and highlight update immediately.',
    expectedBehavior:
      'The base tint and shimmer follow the preset and fall back to the theme when cleared.',
    controls: [
      choice('preset', 'Preset', 'default', [
        'default',
        'brand',
        'sand',
        'slate',
      ]),
      choice('animation', 'Animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const presets: Record<string, [string, string] | undefined> = {
        default: undefined,
        brand: ['lightskyblue', 'aliceblue'],
        sand: ['navajowhite', 'cornsilk'],
        slate: ['lightslategray', 'lightgray'],
      };
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      el.animation = values.animation as WarSkeleton['animation'];
      const pick = presets[String(values.preset)];
      el.color = pick?.[0];
      el.highlightColor = pick?.[1];
      target.append(
        stack(
          doc,
          el,
          readout(
            doc,
            pick ? `color ${pick[0]}, highlight ${pick[1]}` : 'theme defaults',
          ),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['color', 'lightskyblue'],
      ['highlight-color', 'aliceblue'],
    ]),
);
