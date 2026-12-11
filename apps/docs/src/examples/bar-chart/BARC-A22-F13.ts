import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F13',
  title: 'Client-side PDF export',
  description:
    'exportPDF() builds a PDF 1.7 file in the browser, as vectors or a picture.',
  expectedBehavior: 'A valid PDF downloads offline; vector text is selectable.',
  code: "  // chart.exportPDF({ mode: 'vector' })",
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 60 },
    ],
    orientation: 'horizontal',
    exportOptions: { pdf: { mode: 'vector' } },
    setup(
      chart: HTMLElement & { exportChart: (f: string) => Promise<boolean> },
      target: HTMLElement,
    ) {
      const button = target.ownerDocument.createElement('button');
      button.textContent = 'Download PDF';
      button.addEventListener('click', () => void chart.exportChart('pdf'));
      target.append(button);
    },
  },
});
