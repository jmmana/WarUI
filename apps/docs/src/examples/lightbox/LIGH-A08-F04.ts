import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F04',
  'Density and size scales',
  'Density and size change spacing and dimensions.',
  {
    setup: ({ s, button }) => {
      for (const density of ['compact', 'spacious'] as const)
        button(density, () => {
          s.density = density;
          s.open();
        });
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => {
          s.style.removeProperty('--war-lightbox-width');
          s.mode = 'overlay';
          s.size = size;
          s.open();
        });
    },
    code: "for (const density of ['compact', 'spacious'] as const) button(density, () => { s.density = density; s.open(); });\nfor (const size of ['sm', 'md', 'lg'] as const) button(size, () => { s.style.removeProperty('--war-lightbox-width'); s.mode = 'overlay'; s.size = size; s.open(); });",
  },
);
