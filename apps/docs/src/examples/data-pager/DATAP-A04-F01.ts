import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F01',
    title: 'Link the pager to a grid or list',
    description:
      'The pager fills a list by id, so page changes update it without glue code.',
    expectedBehavior:
      'Clicking Next replaces the list with the next ten items.',
    controls: [
      { name: 'bound', label: 'Bound by id', type: 'checkbox', default: true },
    ],
    render(target, values) {
      const list = target.ownerDocument.createElement('ul');
      list.id = 'pager-list';
      target.append(list);
      const { pager } = dataPager(
        target,
        [...(values.bound ? ([['for', 'pager-list']] as const) : [])],
        { items: Array.from({ length: 95 }, (_, i) => `Item ${i + 1}`) },
      );
      if (!values.bound) list.textContent = 'Not bound: the list stays empty.';
      void pager;
    },
  },
  (frame) => dataPagerSource(frame, [['for', 'list']]),
);
