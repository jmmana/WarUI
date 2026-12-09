import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F15',
  title: 'Minimal re-rendering',
  expected:
    'Changing one item in the data updates that item only; other items keep their DOM nodes.',
  controls: [],
  markup: () => '',
  setup: (accordion, _values, log, button) => {
    const rows = ['a', 'b', 'c'].map((value) => ({
      value,
      header: value,
      content: value,
    }));
    accordion.items = [...rows];
    void accordion.updateComplete.then(() => {
      const nodes = accordion.getItems();
      button('Rename B', () => {
        rows[1] = { ...rows[1]!, header: 'b (renamed)' };
        accordion.items = [...rows];
        void accordion.updateComplete.then(() =>
          log(
            `same nodes: ${accordion.getItems().every((node, i) => node === nodes[i])}`,
          ),
        );
      });
    });
  },
});
