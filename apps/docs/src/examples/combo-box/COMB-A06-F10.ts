import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F10',
  'Collision Boundary and Reference Visibility',
  'The list stays inside the dashed boundary and closes when the field leaves it.',
  [['close-when-hidden', true]],
  {
    options: Array.from({ length: 60 }, (_, i) => `Option ${i + 1}`),
    setup: (box) => {
      const frame = box.ownerDocument.createElement('div');
      frame.style.cssText =
        'block-size:14rem;overflow:auto;border:1px dashed;padding:.5rem';
      queueMicrotask(() => {
        box.before(frame);
        frame.append(box);
        const filler = box.ownerDocument.createElement('div');
        filler.style.blockSize = '30rem';
        frame.append(filler);
      });
      box.boundary = frame;
    },
  },
);
