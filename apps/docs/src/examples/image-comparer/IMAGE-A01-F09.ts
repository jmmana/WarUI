import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F09',
  'Snap points and steps',
  'The divider snaps to points and moves in steps.',
  {
    attributes: [
      ['snap', '0 25 50 75 100'],
      ['step', '5'],
    ],
    setup: ({ s, log, button }) => {
      const press = (key: string) => {
        s.shadowRoot!.querySelector('[role=slider]')!.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true }),
        );
      };
      button('Ask for 73', () => {
        s.setPosition(73);
        log(`position ${s.position}`);
      });
      button('Arrow right', () => {
        press('ArrowRight');
        log(`position ${s.position}`);
      });
    },
    code: "const press = (key: string) => { s.shadowRoot!.querySelector('[role=slider]')!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); };\nbutton('Ask for 73', () => { s.setPosition(73); log(`position ${s.position}`); });\nbutton('Arrow right', () => { press('ArrowRight'); log(`position ${s.position}`); });",
  },
);
