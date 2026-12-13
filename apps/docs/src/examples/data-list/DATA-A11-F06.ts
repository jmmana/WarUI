import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = {
  id: number;
  name: string;
  group: string;
  qty: number;
  status: string;
};
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    qty: (i * 7) % 23,
    status: ['active', 'paused', 'done'][i % 3]!,
  }));
void rows;

export default datalistExample({
  id: 'DATA-A11-F06',
  title: 'State versioning and migration',
  expected: 'Older saved state migrates step by step to the current version.',
  controls: [choice('version', 'Stored version', '1', ['0', '1', '2'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(30);
    list.stateVersion = 2;
    list.stateMigrations = {
      0: (state) => ({ ...state }),
      1: (state) => ({ ...state, search: state['query'] }),
    };
    button('Restore old state', () =>
      log(
        String(
          list.setState({
            version: Number(values.version),
            query: 'item 3',
          } as never),
        ),
      ),
    );
  },
});
