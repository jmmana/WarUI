import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F11',
  'Keyboard-only Home / End & PageUp / PageDown rapid jump navigation',
  'Home and End jump to the ends; PageUp and PageDown move a whole view.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...Array.from({ length: 12 }, (_, i) =>
          el('div', `Card ${i + 1}`, {
            style:
              'border:1px solid;display:grid;place-items:center;min-block-size:7rem;border-radius:.5rem',
          }),
        ),
      );
      s.slidesPerView = 3;
      const press = (key: string) => {
        s.shadowRoot!.querySelector('.track')!.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
        );
        log(`${key}: first slide ${s.activeIndex + 1}`);
      };
      for (const key of ['End', 'Home', 'PageDown', 'PageUp'])
        button(key, () => press(key));
    },
    code: "s.replaceChildren(...Array.from({ length: 12 }, (_, i) => el('div', `Card ${i + 1}`, { style: 'border:1px solid;display:grid;place-items:center;min-block-size:7rem;border-radius:.5rem' })));\ns.slidesPerView = 3;\nconst press = (key: string) => { s.shadowRoot!.querySelector('.track')!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true })); log(`${key}: first slide ${s.activeIndex + 1}`); };\nfor (const key of ['End', 'Home', 'PageDown', 'PageUp']) button(key, () => press(key));",
  },
);
