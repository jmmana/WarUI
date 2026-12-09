import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F04',
  'Screen-reader announcements',
  'Keyboard moves and collapses are announced.',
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
      s.addEventListener('war-announce', (event) =>
        log(
          `announced: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Arrow key', () => {
        press('ArrowRight');
      });
      button('Collapse', () => {
        s.toggle(0);
      });
    },
    code: "const press = (name: string, shiftKey = false) => { s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, composed: true })); };\ns.addEventListener('war-announce', (event) => log(`announced: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Arrow key', () => { press('ArrowRight'); });\nbutton('Collapse', () => { s.toggle(0); });",
  },
);
