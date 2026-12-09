import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F08',
  'Typed API and events',
  'Typed properties, methods and event details.',
  {
    setup: async ({ s, log, button }) => {
      const { WarTour } = await import('@warlockcode/warui');
      button('Inspect types at run time', () =>
        log([s instanceof WarTour, ...Object.keys(s.getState())].join(', ')),
      );
    },
    code: "const { WarTour } = await import('@warlockcode/warui');\nbutton('Inspect types at run time', () => log([s instanceof WarTour, ...Object.keys(s.getState())].join(', ')));",
  },
);
