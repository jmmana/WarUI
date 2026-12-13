import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { runMatrix } from '@warlockcode/warui';

const rows = (count = 12) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));

export default datalistExample({
  id: 'DATA-A13-F20',
  title: 'Cross-framework conformance matrix',
  expected:
    'Each scenario runs against each adapter; a broken adapter shows a red cell with a diff.',
  controls: [check('fault', 'Inject fault', false)],
  setup(list, values, log, button) {
    void values;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(10);
    const make = (broken: boolean) => () => {
      let selection: unknown[] = [];
      return {
        name: broken ? 'broken' : 'ok',
        select: (k: unknown) => {
          selection = broken ? [] : [k];
        },
        sortBy: () => undefined,
        setFilter: () => undefined,
        snapshot: () => ({ selection }),
      };
    };
    button('Run all', () => {
      const results = runMatrix(
        [make(false), make(!!values.fault)],
        [
          {
            name: 'select',
            run: (a) => a.select(1),
            expected: { selection: [1] },
          },
        ],
      );
      for (const r of results)
        log(
          `${r.adapter}/${r.scenario}: ${r.passed ? 'pass' : 'FAIL ' + JSON.stringify(r.diff)}`,
        );
    });
  },
});
