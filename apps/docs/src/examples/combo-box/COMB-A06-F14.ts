import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F14',
  'Portal vs Inline Rendering and Layering',
  'Inside a clipping box the inline list is cut; fixed or top-layer rendering escapes it.',
  [],
  {
    setup: (box) => {
      const clip = box.ownerDocument.createElement('div');
      clip.style.cssText =
        'overflow:hidden;block-size:5rem;border:1px dashed;padding:.5rem';
      queueMicrotask(() => {
        box.before(clip);
        clip.append(box);
      });
    },
    actions: ['inline', 'fixed', 'top-layer'].map(
      (v) =>
        [
          v,
          (box) => {
            box.strategy = v as never;
            box.show();
            return { strategy: v };
          },
        ] as const,
    ),
  },
);
