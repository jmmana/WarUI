import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F03',
  'Proportional corner vs. single-axis edge resize behavior',
  'An edge handle changes one axis; a corner handle changes both.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Drag east +40', async () => {
        const a = size(s);
        await drag(s, 'e', 40, 0);
        log(`east: ${a} -> ${size(s)} (width only)`);
      });
      button('Drag south +30', async () => {
        const a = size(s);
        await drag(s, 's', 0, 30);
        log(`south: ${a} -> ${size(s)} (height only)`);
      });
      button('Drag south-east +40,+30', async () => {
        const a = size(s);
        await drag(s, 'se', 40, 30);
        log(`corner: ${a} -> ${size(s)} (both)`);
      });
    },
    code: "await s.updateComplete;\nbutton('Drag east +40', async () => { const a = size(s); await drag(s, 'e', 40, 0); log(`east: ${a} -> ${size(s)} (width only)`); });\nbutton('Drag south +30', async () => { const a = size(s); await drag(s, 's', 0, 30); log(`south: ${a} -> ${size(s)} (height only)`); });\nbutton('Drag south-east +40,+30', async () => { const a = size(s); await drag(s, 'se', 40, 30); log(`corner: ${a} -> ${size(s)} (both)`); });",
  },
);
