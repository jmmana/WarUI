import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F07',
  'Brand theming kit',
  'One brand colour builds a theme with contrast results.',
  {
    setup: async ({ s, log, button }) => {
      const { WarLightbox } = await import('@warlockcode/warui');
      for (const color of ['#7c3aed', '#0f766e'])
        button(color, () => {
          s.brand = color;
          s.open();
          for (const check of WarLightbox.createTheme({ color }).contrast.slice(
            0,
            3,
          ))
            log(
              `${check.name}: ${check.ratio.toFixed(2)} ${check.pass ? 'pass' : 'fail'}`,
            );
        });
    },
    code: "const { WarLightbox } = await import('@warlockcode/warui');\nfor (const color of ['#7c3aed', '#0f766e']) button(color, () => { s.brand = color; s.open(); for (const check of WarLightbox.createTheme({ color }).contrast.slice(0, 3)) log(`${check.name}: ${check.ratio.toFixed(2)} ${check.pass ? 'pass' : 'fail'}`); });",
  },
);
