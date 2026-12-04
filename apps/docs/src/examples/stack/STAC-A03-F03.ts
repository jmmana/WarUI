import {
  apply,
  choice,
  frame as box,
  num,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A03-F03',
    title: 'Divider thickness and spacing with gap',
    description:
      'Dividers stay centred inside the gap whatever the gap size; --war-stac-divider-width changes the thickness.',
    expectedBehavior:
      'Dividers remain evenly centred between items across gap sizes and thicknesses.',
    controls: [
      choice('gap', 'Gap', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
      num('thickness', 'Divider thickness (px)', 1, 1, 4),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['divider', true]], 4);
      apply(element, values, ['gap']);
      element.style.setProperty(
        '--war-stac-divider-width',
        `${Number(values['thickness'] ?? 1)}px`,
      );
      target.append(box(doc, 'padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['divider', true],
      ['gap', 'xl'],
    ]),
);
