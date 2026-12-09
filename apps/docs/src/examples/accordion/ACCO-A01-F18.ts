import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F18',
  title: 'Data-driven recursive nesting',
  expected:
    'An entry with a children array renders a nested accordion in its panel.',
  controls: [],
  markup: () => '',
  setup: (accordion) => {
    accordion.items = [
      {
        value: 'docs',
        header: 'Docs',
        expanded: true,
        children: [
          { value: 'guide', header: 'Guide', content: 'Start here.' },
          {
            value: 'api',
            header: 'API',
            children: [
              { value: 'events', header: 'Events', content: 'war-* events.' },
            ],
          },
        ],
      },
    ];
  },
});
