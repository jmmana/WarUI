import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A04-F12',
    title: 'Analytics-free hooks',
    description:
      'Use is reported to the host through plain events; the library sends nothing.',
    expectedBehavior: 'Each click or change adds a plain record to the log.',
    controls: [
      { name: 'on', label: 'Listen', type: 'checkbox', default: true },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['jumper', true],
      ]);
      const log = target.ownerDocument.createElement('ol');
      target.append(log);
      if (values.on)
        pager.addEventListener('war-interaction', (e: Event) => {
          const item = target.ownerDocument.createElement('li');
          item.textContent = JSON.stringify((e as CustomEvent).detail);
          log.append(item);
        });
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
