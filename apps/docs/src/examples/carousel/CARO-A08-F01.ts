import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F01',
  'Semantic CSS custom property (--war-carousel-*) design token architecture',
  'CSS custom properties restyle gap, arrows and dots without touching the markup.',
  {
    setup: ({ s, log, button }) => {
      const set = (name: string, value: string) => {
        s.style.setProperty(name, value);
        log(`${name}: ${value}`);
      };
      button('Big arrows', () => set('--war-carousel-arrow-size', '3.5rem'));
      button('Orange dots', () => set('--war-carousel-dot-active', 'orange'));
      button('Square slides', () => set('--war-carousel-radius', '0'));
      button('Arrow fill', () => set('--war-carousel-arrow-bg', 'gold'));
    },
    code: "const set = (name: string, value: string) => { s.style.setProperty(name, value); log(`${name}: ${value}`); };\nbutton('Big arrows', () => set('--war-carousel-arrow-size', '3.5rem'));\nbutton('Orange dots', () => set('--war-carousel-dot-active', 'orange'));\nbutton('Square slides', () => set('--war-carousel-radius', '0'));\nbutton('Arrow fill', () => set('--war-carousel-arrow-bg', 'gold'));",
  },
);
