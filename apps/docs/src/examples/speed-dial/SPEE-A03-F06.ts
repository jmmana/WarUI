import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F06',
  'Inline / toolbar embedding without layout jump (inline="true" | "false")',
  'Inside a toolbar the dial keeps its size; opening it moves nothing.',
  {
    setup: async ({ d, stage, log, button, el }) => {
      const bar = el('div', '', {
        style:
          'display:flex;gap:.5rem;align-items:center;margin-block-start:10rem',
      });
      stage.append(bar);
      bar.append(
        el('button', 'Bold', { type: 'button' }),
        d,
        el('button', 'Italic', { type: 'button' }),
      );
      d.size = 'sm';
      button('Open and measure the toolbar', async () => {
        const before = bar.offsetHeight;
        d.openDial();
        await d.updateComplete;
        log(`toolbar height ${before} -> ${bar.offsetHeight}`);
      });
    },
    code: "const bar = el('div', '', { style: 'display:flex;gap:.5rem;align-items:center;margin-block-start:10rem' });\nstage.append(bar);\nbar.append(el('button', 'Bold', { type: 'button' }), d, el('button', 'Italic', { type: 'button' }));\nd.size = 'sm';\nbutton('Open and measure the toolbar', async () => { const before = bar.offsetHeight; d.openDial(); await d.updateComplete; log(`toolbar height ${before} -> ${bar.offsetHeight}`); });",
  },
);
