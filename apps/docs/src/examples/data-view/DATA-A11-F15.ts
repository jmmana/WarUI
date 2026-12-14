import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A11-F15',
  title: 'Tailwind and utility CSS compatibility',
  expected:
    'State attributes (data-selected, data-disabled, data-hover, data-focus-visible) work with attribute variants. partClassNames goes through classMerge. The preset is optional.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log) {
    element.keyField = 'id';
    element.theme = {
      partClassNames: { row: 'data-[selected]:font-bold p-2' },
      classMerge: (existing, extra) =>
        [...new Set(`${existing} ${extra}`.split(/\s+/).filter(Boolean))].join(
          ' ',
        ),
    };
    element.selectedKeys = [1];
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    log('classMerge applied to row');
  },
});
