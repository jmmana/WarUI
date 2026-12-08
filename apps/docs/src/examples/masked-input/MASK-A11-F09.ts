import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F09',
  'Resize and container responsiveness',
  'Below the breakpoint a side label moves on top; drag the corner of the box to try.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['label-placement', 'left'],
        ['placement-breakpoint', '320'],
      ],
    ],
    setup: ([f]) => {
      const box = f!.ownerDocument.createElement('div');
      box.style.cssText =
        'resize:horizontal;overflow:auto;width:28rem;border:1px dashed';
      f!.before(box);
      box.append(f!);
    },
    readout: ([f]) =>
      `placement=${f!.labelPlacement} breakpoint=${f!.placementBreakpoint}`,
    check: { expect: 'placement=left breakpoint=320' },
  },
);
