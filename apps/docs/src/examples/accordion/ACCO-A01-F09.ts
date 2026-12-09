import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F09',
  title: 'Render-function content',
  expected: 'The first panel is produced by a function that receives the item.',
  controls: [],
  setup: (accordion, _values, log) => {
    accordion.getItems()[0]!.renderContent = (entry) =>
      `Rendered for "${entry.value}" at ${new Date(0).getUTCFullYear()}.`;
    log('renderContent assigned to the first item');
  },
});
