import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F04',
  'Media / video / canvas frame resizing pattern (`aspectRatio="16/9"`)',
  'Demonstrates a proportional `16:9` media/preview frame inside `WarResizableBox` that scales smoothly while preserving aspect ratio.',
  {
    attributes: [
      ['aspect-ratio', '16/9'],
      ['width', '320'],
      ['height', '180'],
      ['min-width', '160'],
      ['max-width', '640'],
    ],
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      s.replaceChildren(
        el('div', 'Video frame', {
          style:
            'display:grid;place-items:center;block-size:100%;background:#222;color:#fff',
        }),
      );
      button('Drag the corner', async () => {
        await drag(s, 'se', 120, 0);
        log(`${size(s)} = ${(s.getWidth() / s.getHeight()).toFixed(2)}`);
      });
    },
    code: "s.replaceChildren(el('div', 'Video frame', { style: 'display:grid;place-items:center;block-size:100%;background:#222;color:#fff' }));\nbutton('Drag the corner', async () => { await drag(s, 'se', 120, 0); log(`${size(s)} = ${(s.getWidth() / s.getHeight()).toFixed(2)}`); });",
  },
);
