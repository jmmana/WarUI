import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F11',
  'Keyboard-accessible slide card action patterns (tabindex & interactive children)',
  'Buttons inside the visible slide are reachable by Tab; those on hidden slides are not. Arrow keys inside a text field are left to the field.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...[1, 2, 3].map((i) => {
          const slide = el('div', '', {
            style: 'padding:2rem;border:1px solid;display:flex;gap:.5rem',
          });
          slide.append(
            el('button', `Buy ${i}`, { type: 'button' }),
            el('input', '', { 'aria-label': `Note ${i}` }),
          );
          return slide;
        }),
      );
      button('Arrow in a field', () => {
        s.slides[0]!.querySelector('input')!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            bubbles: true,
            composed: true,
          }),
        );
        log(`still on slide ${s.activeIndex + 1}`);
      });
      button('Reachable buttons', async () => {
        await s.updateComplete;
        log(
          s.slides
            .map((slide) =>
              slide.hasAttribute('inert') ? 'inert' : 'tabbable',
            )
            .join(', '),
        );
      });
    },
    code: "s.replaceChildren(...[1, 2, 3].map((i) => { const slide = el('div', '', { style: 'padding:2rem;border:1px solid;display:flex;gap:.5rem' }); slide.append(el('button', `Buy ${i}`, { type: 'button' }), el('input', '', { 'aria-label': `Note ${i}` })); return slide; }));\nbutton('Arrow in a field', () => { s.slides[0]!.querySelector('input')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true })); log(`still on slide ${s.activeIndex + 1}`); });\nbutton('Reachable buttons', async () => { await s.updateComplete; log(s.slides.map((slide) => (slide.hasAttribute('inert') ? 'inert' : 'tabbable')).join(', ')); });",
  },
);
