import { SelectGridCellEditor } from '@warlockcode/warui';
import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F16',
  'Server-Side Commit with Optimistic Update and Rollback',
  'A rejected save restores the previous value.',
  {
    attributes: [
      ['label', 'Server-Side Commit with Optimistic Update and Rollback'],
    ],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      const cell = new SelectGridCellEditor<string>('a', {
        save: (value) =>
          value === 'bad' ? Promise.reject(new Error('server')) : undefined,
      });
      cell.activate('enter');
      void Promise.resolve(cell.pick('bad'))
        .then((ok) => {
          check(target, 'a rejected save reports failure', ok === false);
          check(
            target,
            'the previous value is restored',
            cell.value === 'a',
            `value ${String(cell.value)}`,
          );
          cell.activate('enter');
          return Promise.resolve(cell.pick('b'));
        })
        .then(() => check(target, 'a later save succeeds', cell.value === 'b'));
    },
  },
);
