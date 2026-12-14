import { selectPosition } from '@warlockcode/warui';
import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F08',
  'Popup Positioning Inside Scrolling Grids',
  'The popup flips above the cell near the bottom edge.',
  {
    attributes: [['label', 'Popup Positioning Inside Scrolling Grids']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      const anchor = { top: 560, bottom: 590, left: 40, right: 240 };
      const input = {
        anchor,
        panel: { width: 200, height: 300 },
        viewport: { width: 800, height: 600 },
        side: 'bottom' as const,
        align: 'start' as const,
        offset: 4,
        rtl: false,
      };
      const near = selectPosition(input);
      const roomy = selectPosition({
        ...input,
        anchor: { ...anchor, top: 20, bottom: 50 },
      });
      check(
        target,
        'flips above near the bottom edge',
        near.side === 'top',
        `side ${near.side}`,
      );
      check(
        target,
        'stays below when there is room',
        roomy.side === 'bottom',
        `side ${roomy.side}`,
      );
    },
  },
);
