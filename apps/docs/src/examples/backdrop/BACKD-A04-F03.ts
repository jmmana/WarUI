import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F03',
    title: 'Use with menus and popovers',
    description:
      'adaptive-dim dims lightly only when the content area reaches adaptive-threshold; small popovers stay undimmed.',
    expectedBehavior: 'The large panel dims; the small one does not.',
    controls: [
      {
        name: 'threshold',
        label: 'Threshold (px area)',
        type: 'number',
        default: 20000,
        min: 0,
        max: 200000,
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['adaptive-dim', '0.2'],
        ['adaptive-threshold', String(v.threshold)],
      ]);
      const card = doc.createElement('div');
      card.textContent = 'Dialog content';
      card.style.cssText =
        'background:var(--war-color-surface);color:var(--war-color-on-surface);padding:1rem';
      demo.backdrop.append(card);
      card.style.width = '12rem';
      card.style.height = '6rem';
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['adaptive-dim', '0.2'],
      ['adaptive-threshold', '20000'],
    ]),
);
