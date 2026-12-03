import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A05-F11',
    title: 'Touch and magnification',
    description:
      'Controls are at least 24 CSS pixels (44 with touch-targets or a coarse pointer), sized in rem so large text scales them, and the label wraps instead of clipping.',
    expectedBehavior:
      'At any zoom the layout stays usable and the label remains readable.',
    api: [
      {
        kind: 'attribute',
        name: 'touch-targets',
        type: 'boolean',
        description:
          'Enlarges controls to 44 CSS pixels and lets the label wrap.',
      },
      {
        kind: 'attribute',
        name: 'size',
        type: 'sm | md | lg',
        description: 'Scales the label text.',
      },
    ],
    controls: [
      choice('zoom', 'Zoom', '100%', ['100%', '200%', '400%']),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, { zoom, size }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        [
          'label',
          'A long label that must wrap instead of being clipped at high zoom',
        ],
        ['collapsible', true],
        ['action', 'Go'],
        ['touch-targets', true],
        ['size', String(size)],
      ]);
      const box = stage(
        doc,
        'column',
        text(doc, 'Above'),
        el,
        text(doc, 'Below'),
      );
      box.style.fontSize = String(zoom);
      box.style.maxInlineSize = '24rem';
      target.append(box);
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Section'],
      ['collapsible', true],
      ['touch-targets', true],
    ]),
);
