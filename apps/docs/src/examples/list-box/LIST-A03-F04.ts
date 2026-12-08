import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F04',
  'Server-side filtering',
  'Results come from a service, with a loading state.',
  {
    attributes: [
      ['label', 'Server search'],
      ['searchable', true],
      ['debounce', '250'],
    ],
    setup: ({ s, button }) => {
      const cities = ['Bogota', 'Boston', 'Berlin', 'Lima', 'Lisbon'];
      s.loadItems = (query) =>
        new Promise((done) =>
          setTimeout(
            () =>
              done(
                cities.filter((c) =>
                  c.toLowerCase().includes(query.toLowerCase()),
                ),
              ),
            400,
          ),
        );
      button('Query "bo"', () => s.search('bo'));
    },
    code: "const cities = ['Bogota', 'Boston', 'Berlin', 'Lima', 'Lisbon'];\ns.loadItems = (query) => new Promise((done) => setTimeout(() => done(cities.filter((c) => c.toLowerCase().includes(query.toLowerCase()))), 400));\nbutton('Query \"bo\"', () => s.search('bo'));",
  },
);
