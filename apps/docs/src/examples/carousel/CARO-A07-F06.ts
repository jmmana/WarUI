import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F06',
  'Full keyboard navigation map (ArrowLeft/ArrowRight, Home, End, PageUp/PageDown)',
  'Every move has a key, listed by showKeymap and overridable.',
  {
    setup: ({ s, log, button }) => {
      const press = (name: string) =>
        s
          .shadowRoot!.querySelector('.track')!
          .dispatchEvent(
            new KeyboardEvent('keydown', {
              key: name,
              bubbles: true,
              composed: true,
            }),
          );
      for (const name of [
        'ArrowRight',
        'ArrowLeft',
        'End',
        'Home',
        'PageDown',
        'PageUp',
      ])
        button(name, () => {
          press(name);
          log(`${name}: slide ${s.activeIndex + 1}`);
        });
      button('Keyboard off', () => {
        s.keyboard = false;
        log('keyboard false');
      });
    },
    code: "const press = (name: string) => s.shadowRoot!.querySelector('.track')!.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true }));\nfor (const name of ['ArrowRight', 'ArrowLeft', 'End', 'Home', 'PageDown', 'PageUp']) button(name, () => { press(name); log(`${name}: slide ${s.activeIndex + 1}`); });\nbutton('Keyboard off', () => { s.keyboard = false; log('keyboard false'); });",
  },
);
