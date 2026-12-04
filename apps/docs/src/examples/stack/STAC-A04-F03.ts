import {
  frame as box,
  num,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F03',
    title: 'Fluid width vs. fixed or capped width containers',
    description:
      'full-width fills the parent and max-width caps it, so the stack never overflows narrow screens or stretches on wide ones.',
    expectedBehavior:
      'The stack fills the container up to 640px and stays capped above it.',
    controls: [
      num('width', 'Container width (px)', 800, 320, 960),
      num('max', 'Max width (px)', 640, 320, 960),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['full-width', true],
          ['max-width', `${Number(values['max'])}px`],
        ],
        3,
      );
      const inner = box(doc, 'padding:0.25rem', element);
      element.style.outline = '1px dotted var(--war-color-border-subtle)';
      target.append(
        box(
          doc,
          `inline-size:${Number(values['width'])}px;max-inline-size:100%;padding:0.5rem;overflow:hidden`,
          inner,
        ),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['full-width', true],
      ['max-width', '640px'],
    ]),
);
