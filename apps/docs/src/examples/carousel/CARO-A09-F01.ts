import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F01',
  'Automatic RTL slide track direction, drag gesture & arrow mirroring (dir="rtl")',
  'In right-to-left the track starts at the right, arrows swap sides and mirror, and arrow keys and drag follow.',
  {
    setup: ({ s, log, button }) => {
      const report = () => {
        const a = s.slides[0]!.getBoundingClientRect();
        const b = s.slides[1]!.getBoundingClientRect();
        log(
          `slide 2 is to the ${b.left < a.left ? 'left' : 'right'} of slide 1`,
        );
      };
      button('RTL', async () => {
        s.dir = 'rtl';
        s.requestUpdate();
        await s.updateComplete;
        report();
      });
      button('LTR', async () => {
        s.dir = 'ltr';
        s.requestUpdate();
        await s.updateComplete;
        report();
      });
      button('ArrowLeft key', () => {
        s.shadowRoot!.querySelector('.track')!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowLeft',
            bubbles: true,
            composed: true,
          }),
        );
        log(`slide ${s.activeIndex + 1}`);
      });
    },
    code: "const report = () => { const a = s.slides[0]!.getBoundingClientRect(); const b = s.slides[1]!.getBoundingClientRect(); log(`slide 2 is to the ${b.left < a.left ? 'left' : 'right'} of slide 1`); };\nbutton('RTL', async () => { s.dir = 'rtl'; s.requestUpdate(); await s.updateComplete; report(); });\nbutton('LTR', async () => { s.dir = 'ltr'; s.requestUpdate(); await s.updateComplete; report(); });\nbutton('ArrowLeft key', () => { s.shadowRoot!.querySelector('.track')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, composed: true })); log(`slide ${s.activeIndex + 1}`); });",
  },
);
