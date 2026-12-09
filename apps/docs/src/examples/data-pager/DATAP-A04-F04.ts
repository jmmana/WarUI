import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F04',
    title: 'Sorting and filtering coordination',
    description:
      'A new sort or filter returns to page one by rule; events are ordered request then applied.',
    expectedBehavior:
      'Changing the sort key resets to page one when the rule is on.',
    controls: [
      {
        name: 'rule',
        label: 'Reset on',
        type: 'select',
        default: 'change',
        options: ['change', 'filter', 'sort', 'never'].map((value) => ({
          value,
          label: value,
        })),
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['page', '4'],
        ['reset-on', String(values.rule)],
      ]);
      const sort = target.ownerDocument.createElement('button');
      sort.type = 'button';
      sort.textContent = 'Change sort';
      let n = 0;
      sort.addEventListener('click', () => {
        pager.sortKey = `sort-${(n += 1)}`;
      });
      target.append(sort);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['reset-on', 'sort'],
      ['sort-key', 'name'],
    ]),
);
