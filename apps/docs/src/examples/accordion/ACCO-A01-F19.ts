import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F19',
  title: 'Mixed declarative and data composition',
  expected:
    'Markup items render first and data items follow, all in one keyboard order.',
  controls: [],
  setup: (accordion) => {
    accordion.items = [
      {
        value: 'extra',
        header: 'From data',
        content: 'Added by the items property.',
      },
    ];
  },
});
