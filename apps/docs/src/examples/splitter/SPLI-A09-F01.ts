import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F01',
  'Right-to-left mirroring',
  'In right-to-left the first pane is on the right and arrow keys mirror.',
  {
    setup: ({ s, log, button }) => {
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
      const read = () => {
        const [a, b] = [...s.shadowRoot!.querySelectorAll('.pane')].map(
          (p) => p.getBoundingClientRect().x,
        );
        log(
          `first pane on the ${a! > b! ? 'right' : 'left'}, ${s.getState().pixels.join('|')}`,
        );
      };
      button('RTL', async () => {
        s.dir = 'rtl';
        s.requestUpdate();
        await s.updateComplete;
        read();
      });
      button('ArrowLeft', async () => {
        press('ArrowLeft', true);
        await s.updateComplete;
        read();
      });
    },
    code: "const press = (name: string, shiftKey = false) => { s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, composed: true })); };\nconst read = () => { const [a, b] = [...s.shadowRoot!.querySelectorAll('.pane')].map((p) => p.getBoundingClientRect().x); log(`first pane on the ${a! > b! ? 'right' : 'left'}, ${s.getState().pixels.join('|')}`); };\nbutton('RTL', async () => { s.dir = 'rtl'; s.requestUpdate(); await s.updateComplete; read(); });\nbutton('ArrowLeft', async () => { press('ArrowLeft', true); await s.updateComplete; read(); });",
  },
);
