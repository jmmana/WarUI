import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A02-F08',
  'Configurable spring & cubic-bezier easing physics (easing, springConfig)',
  'easing takes a name or cubic-bezier points and springConfig a stiffness and damping.',
  {
    setup: ({ s, log, button }) => {
      const move = async (name: string) => {
        const track = s.shadowRoot!.querySelector<HTMLElement>('.track')!;
        s.goTo(s.activeIndex === 0 ? 1 : 0);
        await new Promise((done) => setTimeout(done, 200));
        log(
          `${name}: after 200ms the track is at ${Math.round(track.scrollLeft)}px`,
        );
      };
      button('Linear', () => {
        s.springConfig = null;
        s.easing = 'linear';
        void move('linear');
      });
      button('Bezier', () => {
        s.springConfig = null;
        s.easing = [0.9, 0, 0.1, 1];
        void move('cubic-bezier(.9,0,.1,1)');
      });
      button('Spring', () => {
        s.springConfig = { stiffness: 200, damping: 12 };
        void move('spring');
      });
    },
    code: "const move = async (name: string) => {\n  const track = s.shadowRoot!.querySelector<HTMLElement>('.track')!;\n  s.goTo(s.activeIndex === 0 ? 1 : 0);\n  await new Promise((done) => setTimeout(done, 200));\n  log(`${name}: after 200ms the track is at ${Math.round(track.scrollLeft)}px`);\n};\nbutton('Linear', () => { s.springConfig = null; s.easing = 'linear'; void move('linear'); });\nbutton('Bezier', () => { s.springConfig = null; s.easing = [0.9, 0, 0.1, 1]; void move('cubic-bezier(.9,0,.1,1)'); });\nbutton('Spring', () => { s.springConfig = { stiffness: 200, damping: 12 }; void move('spring'); });",
  },
);
