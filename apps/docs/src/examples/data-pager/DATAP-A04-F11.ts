import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F11',
    title: 'Events and details',
    description:
      'Change events carry page, size, range and cause, in a documented order.',
    expectedBehavior:
      'The log lists war-page-change, war-page-changed, war-pagechange and war-sizechange in order.',
    controls: [
      {
        name: 'size',
        label: 'Change the size too',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      const log = target.ownerDocument.createElement('ol');
      target.append(log);
      for (const name of [
        'war-page-change',
        'war-page-changed',
        'war-pagechange',
        'war-sizechange',
      ])
        pager.addEventListener(name, (e: Event) => {
          const d = (e as CustomEvent).detail;
          const item = target.ownerDocument.createElement('li');
          item.textContent = `${name}: page ${d.page}, size ${d.pageSize}, ${d.reason}/${d.source}`;
          log.append(item);
        });
      if (values.size) pager.setPageSize(25);
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
