import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A06-F10',
  'Multi-brand theme palette scoping & CSS light-dark() support',
  'brand derives a theme for one carousel only, and tokens accept light-dark().',
  {
    setup: ({ s, log, button, make }) => {
      const second = make({ label: 'Other brand' });
      button('Two brands', () => {
        s.brand = '#7c3aed';
        second.brand = '#0f766e';
        log(`brands ${s.brand} and ${second.brand}`);
      });
      button('light-dark() dots', () => {
        s.style.colorScheme = 'dark';
        s.style.setProperty(
          '--war-carousel-dot-active',
          'light-dark(navy, gold)',
        );
        log('dot colour follows the colour scheme');
      });
    },
    code: "const second = make({ label: 'Other brand' });\nbutton('Two brands', () => { s.brand = '#7c3aed'; second.brand = '#0f766e'; log(`brands ${s.brand} and ${second.brand}`); });\nbutton('light-dark() dots', () => { s.style.colorScheme = 'dark'; s.style.setProperty('--war-carousel-dot-active', 'light-dark(navy, gold)'); log('dot colour follows the colour scheme'); });",
  },
);
