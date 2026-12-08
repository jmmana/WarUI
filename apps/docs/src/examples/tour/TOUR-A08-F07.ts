import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F07',
  'Brand theming kit',
  'A few brand values generate a theme with contrast checks.',
  {
    setup: async ({ s, log, button, show }) => {
      const { WarTour } = await import('@warlockcode/warui');
      show();
      button('Apply brand colour', () => (s.brand = '#7a1fa2'));
      button('Contrast report', () => {
        const theme = WarTour.createTheme({ color: '#7a1fa2' });
        log(`passes: ${theme.ok}`);
        log(theme.css('.brand').slice(0, 120));
      });
    },
    code: "const { WarTour } = await import('@warlockcode/warui');\nshow();\nbutton('Apply brand colour', () => (s.brand = '#7a1fa2'));\nbutton('Contrast report', () => { const theme = WarTour.createTheme({ color: '#7a1fa2' }); log(`passes: ${theme.ok}`); log(theme.css('.brand').slice(0, 120)); });",
  },
);
