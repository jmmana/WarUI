import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { defineDataListConfig } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A14-F02',
  title: 'Typed template and slot context',
  expected: 'Every template receives a typed context for its item or list.',
  controls: [check('empty', 'Empty list', false)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(12);
    const config = defineDataListConfig({
      data: values.empty ? [] : rows(3),
      itemKey: 'id',
      itemTemplate: (ctx) =>
        `${ctx.index}: ${String(ctx.key)} selected=${ctx.selected}`,
      headerTemplate: (ctx) => `Header (${ctx.count})`,
      emptyTemplate: () => 'Nothing here',
    });
    button('Render templates', () => {
      log(config.headerTemplate!({ count: config.data.length }));
      log(
        config.data.length
          ? config.itemTemplate!({
              item: config.data[0]!,
              index: 0,
              key: 1,
              selected: false,
            })
          : config.emptyTemplate!(),
      );
    });
  },
});
