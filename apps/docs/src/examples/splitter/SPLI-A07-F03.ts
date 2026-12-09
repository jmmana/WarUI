import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F03',
  'Focus management',
  'Dividers are in the tab order and keep focus while the layout changes.',
  {
    setup: ({ s, log, button }) => {
      const bar = () =>
        s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;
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
      button('Focus and move', async () => {
        bar().focus();
        press('ArrowRight');
        await s.updateComplete;
        log(
          `focus stays on: ${s.shadowRoot!.activeElement?.getAttribute('aria-label')}`,
        );
      });
    },
    code: "const bar = () => s.shadowRoot!.querySelector<HTMLElement>('[role=separator]')!;\nconst press = (name: string, shiftKey = false) => { s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, composed: true })); };\nbutton('Focus and move', async () => { bar().focus(); press('ArrowRight'); await s.updateComplete; log(`focus stays on: ${s.shadowRoot!.activeElement?.getAttribute('aria-label')}`); });",
  },
);
