import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F11',
  'Monospace dimension/diagnostic readouts in RTL (`dir="rtl"`)',
  'Keeps numeric dimension readouts (`480px \u00d7 320px`) and diagnostic values readable and properly ordered even when the page or container is `dir="rtl"`.',
  {
    attributes: [['show-size-badge', 'always']],
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      button('RTL', async () => {
        stage.setAttribute('dir', 'rtl');
        await s.updateComplete;
        log(
          'badge direction ' +
            getComputedStyle(s.shadowRoot!.querySelector('[part=badge]')!)
              .direction,
        );
      });
      button('LTR', () => stage.setAttribute('dir', 'ltr'));
    },
    code: "button('RTL', async () => { stage.setAttribute('dir', 'rtl'); await s.updateComplete; log('badge direction ' + getComputedStyle(s.shadowRoot!.querySelector('[part=badge]')!).direction); });\nbutton('LTR', () => stage.setAttribute('dir', 'ltr'));",
  },
);
