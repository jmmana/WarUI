import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F03',
  title: 'Stable state data attributes',
  expected:
    'The attribute table updates with every interaction. data-state is open or closed on the item, trigger and panel. data-disabled is present only on disabled items. In single mode opening one item sets data-state=closed on the previous one.',
  controls: [
    choice('mode', 'expand-mode', 'single', ['single', 'multiple']),
    choice('orientation', 'orientation', 'vertical', [
      'vertical',
      'horizontal',
    ]),
  ],
  attributes: (values) => [['expand-mode', String(values.mode)]],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.orientation =
      values.orientation === 'horizontal' ? 'horizontal' : 'vertical';
    accordion.items = ['One', 'Two', 'Three', 'Four'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: header,
    }));
    accordion.disabledItems = ['three'];
    accordion.defaultValue = 'one';
    const table = () =>
      void accordion.updateComplete.then(() =>
        log(
          accordion
            .getItems()
            .map(
              (item) =>
                `${item.value}: data-state=${item.getAttribute('data-state')} data-disabled=${String(item.hasAttribute('data-disabled'))} data-orientation=${item.getAttribute('data-orientation')}`,
            )
            .join('\n'),
        ),
      );
    accordion.addEventListener('war-expanded-change', table);
    setTimeout(table, 50);
  },
});
