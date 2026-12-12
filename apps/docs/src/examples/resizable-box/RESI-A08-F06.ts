import {
  warResizableBoxLayoutShift,
  warResizableBoxServerSize,
} from '@warlockcode/warui';
import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F06',
  'Server-side rendering and hydration safety',
  'The server reserves the final size, so hydration does not shift layout.',
  {
    setup: async ({ s, log, button }) => {
      await s.updateComplete;
      button('Measure shift after hydration', () => {
        const size = warResizableBoxServerSize({
          width: 320,
          height: 200,
          minWidth: 120,
          minHeight: 80,
        });
        const rect = { x: 0, y: 0, ...size };
        log(
          `reserved ${size.width}x${size.height}, CLS ${warResizableBoxLayoutShift(rect, rect, { width: 1024, height: 768 })}`,
        );
      });
    },
    code: 'const size = warResizableBoxServerSize({ width: 320, height: 200 });\nwarResizableBoxLayoutShift(before, after, viewport);',
  },
);
