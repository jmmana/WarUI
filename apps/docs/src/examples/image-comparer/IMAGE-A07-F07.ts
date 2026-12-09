import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F07',
  'Pointer-free alternatives',
  'Keys and buttons replace dragging, wheel and hover.',
  {
    attributes: [['tools', 'zoom-in zoom-out reset toggle']],
    setup: ({ s, log, button }) => {
      const press = (key: string) => {
        s.shadowRoot!.querySelector('[role=slider]')!.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true }),
        );
      };
      button('Home', () => {
        press('Home');
        log(`position ${s.position}`);
      });
      button('End', () => {
        press('End');
        log(`position ${s.position}`);
      });
    },
    code: "const press = (key: string) => { s.shadowRoot!.querySelector('[role=slider]')!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); };\nbutton('Home', () => { press('Home'); log(`position ${s.position}`); });\nbutton('End', () => { press('End'); log(`position ${s.position}`); });",
  },
);
