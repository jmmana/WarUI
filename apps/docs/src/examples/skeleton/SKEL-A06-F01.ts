import {
  num,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';
import type { Control } from '../../lib/examples.js';

const text = (name: string, label: string, value: string): Control => ({
  name,
  label,
  type: 'text',
  default: value,
});

export default skeletonExample(
  {
    featureId: 'SKEL-A06-F01',
    title: 'Semantic --war-skel-* tokens',
    description:
      'Customize the base tint, shimmer highlight, radius and line gap with --war-skel-* custom properties and copy the CSS.',
    expectedBehavior:
      'Adjusting any token updates the skeleton immediately and prints valid CSS custom property overrides.',
    controls: [
      text('bg', 'Base color', 'lightsteelblue'),
      text('highlight', 'Highlight color', 'aliceblue'),
      num('radius', 'Radius (px)', 6, 0, 24),
      num('gap', 'Line gap (px)', 8, 4, 20),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '4'],
      ]);
      const declarations = [
        `--war-skel-bg: ${String(values.bg)}`,
        `--war-skel-highlight: ${String(values.highlight)}`,
        `--war-skel-radius: ${String(values.radius)}px`,
        `--war-skel-line-gap: ${String(values.gap)}px`,
      ];
      for (const line of declarations) {
        const [name, value] = line.split(': ') as [string, string];
        el.style.setProperty(name, value);
      }
      const css = readout(
        doc,
        `war-skeleton {\n  ${declarations.join(';\n  ')};\n}`,
      );
      css.style.whiteSpace = 'pre';
      target.append(stack(doc, el, css));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['style', '--war-skel-radius: 6px; --war-skel-line-gap: 8px'],
    ]),
);
