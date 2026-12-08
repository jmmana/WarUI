import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F13',
  title: 'Controlled data mode',
  description: 'Controlled data mode.',
  expectedBehavior:
    'The chart only proposes; press Apply to accept the proposal.',
  code: "  editing: { enabled: true, dataMode: 'controlled' }, onEvent: 'war-data-change', buttons: [['Propose Jan = 90', (c) => { c.addEventListener('war-data-change', (event) => { c.dataset.next = JSON.stringify(event.detail.data); }, { once: true }); c.setValue('Jan', undefined, 90); }], ['Apply', (c) => { if (c.dataset.next) c.data = JSON.parse(c.dataset.next); }]],",
  props: {
    editing: { enabled: true, dataMode: 'controlled' },
    onEvent: 'war-data-change',
    buttons: [
      [
        'Propose Jan = 90',
        (c) => {
          c.addEventListener(
            'war-data-change',
            (event) => {
              c.dataset.next = JSON.stringify(event.detail.data);
            },
            { once: true },
          );
          c.setValue('Jan', undefined, 90);
        },
      ],
      [
        'Apply',
        (c) => {
          if (c.dataset.next) c.data = JSON.parse(c.dataset.next);
        },
      ],
    ],
  },
});
