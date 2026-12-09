import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F05',
  'Shadow DOM style encapsulation & zero host CSS bleed',
  'Encapsulates `WarResizableBox` styles inside Shadow DOM via shared `adoptedStyleSheets` so broad external CSS rules (such as global resets on `div`, `button`, or box-sizing) do not distort container s',
  {
    setup: async (demo) => {
      const { s, log, button, stage, doc } = demo;
      const style = doc.createElement('style');
      style.textContent = 'button{background:red !important;color:white}';
      stage.append(style);
      button('Page styles all buttons red', async () => {
        await s.updateComplete;
        log(
          'handle background: ' +
            getComputedStyle(s.shadowRoot!.querySelector('.handle')!)
              .backgroundColor +
            ' (not red)',
        );
      });
    },
    code: "const style = doc.createElement('style');\nstyle.textContent = 'button{background:red !important;color:white}';\nstage.append(style);\nbutton('Page styles all buttons red', async () => { await s.updateComplete; log('handle background: ' + getComputedStyle(s.shadowRoot!.querySelector('.handle')!).backgroundColor + ' (not red)'); });",
  },
);
