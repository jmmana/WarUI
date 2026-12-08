import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F05',
  'Many instances on one page',
  'Many lists share one resize observer and render when visible.',
  {
    attributes: [
      ['label', 'First'],
      ['lazy-parts', true],
      ['visible-rows', '2'],
    ],
    setup: async ({ log, button, make }) => {
      const { WarListBox } = await import('@warlockcode/warui');
      button('Add 30', () => {
        const start = performance.now();
        for (let i = 0; i < 30; i++)
          make({ label: `List ${i}`, 'lazy-parts': '', 'visible-rows': '2' });
        log(`created in ${(performance.now() - start).toFixed(1)} ms`);
        log(WarListBox.getSharedObserverStats());
      });
    },
    code: "const { WarListBox } = await import('@warlockcode/warui');\nbutton('Add 30', () => { const start = performance.now(); for (let i = 0; i < 30; i++) make({ label: `List ${i}`, 'lazy-parts': '', 'visible-rows': '2' }); log(`created in ${(performance.now() - start).toFixed(1)} ms`); log(WarListBox.getSharedObserverStats()); });",
  },
);
