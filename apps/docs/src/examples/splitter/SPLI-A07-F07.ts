import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F07',
  'Pointer-free alternatives',
  'Everything a drag does has a button or key.',
  {
    attributes: [['collapse-buttons', true]],
    setup: async ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const press = (name: string, shiftKey = false) => {
        s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: name,
            shiftKey,
            bubbles: true,
            composed: true,
          }),
        );
      };
      // The collapse buttons load on demand; wait while the element is connected.
      await s.updateComplete;
      button('Collapse by button', async () => {
        s.shadowRoot!.querySelector<HTMLButtonElement>(
          '.toggles button',
        )!.click();
        await s.updateComplete;
        sizes();
      });
      button('Resize by key', async () => {
        press('Enter');
        press('ArrowRight', true);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst press = (name: string, shiftKey = false) => { s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, composed: true })); };\nawait s.updateComplete;\nbutton('Collapse by button', async () => { s.shadowRoot!.querySelector<HTMLButtonElement>('.toggles button')!.click(); await s.updateComplete; sizes(); });\nbutton('Resize by key', async () => { press('Enter'); press('ArrowRight', true); await s.updateComplete; sizes(); });",
  },
);
