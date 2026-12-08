import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F20',
  title: 'Export from code',
  description: 'Get the file as a Blob or string.',
  expectedBehavior: 'The button shows the CSV.',
  code: "  buttons: [['Show CSV', (c) => alert(c.toCSV())], ['Blob size', (c) => { void c.toBlob('png').then((b) => alert(`${b.size} bytes`)); }]],",
  props: {
    buttons: [
      ['Show CSV', (c) => alert(c.toCSV())],
      [
        'Blob size',
        (c) => {
          void c.toBlob('png').then((b) => alert(`${b.size} bytes`));
        },
      ],
    ],
  },
});
