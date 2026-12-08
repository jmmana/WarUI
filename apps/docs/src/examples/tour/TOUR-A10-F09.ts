import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F09',
  'Data adapters',
  'An adapter turns existing rows into steps.',
  {
    setup: async ({ s, show }) => {
      const { warTourRowsAdapter } = await import('@warlockcode/warui');
      s.adapter = warTourRowsAdapter;
      s.steps = [
        { heading: 'From a database row', body: 'No reshaping by hand.' },
        { heading: 'Second row' },
      ] as never;
      show();
    },
    code: "const { warTourRowsAdapter } = await import('@warlockcode/warui');\ns.adapter = warTourRowsAdapter;\ns.steps = [{ heading: 'From a database row', body: 'No reshaping by hand.' }, { heading: 'Second row' }] as never;\nshow();",
  },
);
