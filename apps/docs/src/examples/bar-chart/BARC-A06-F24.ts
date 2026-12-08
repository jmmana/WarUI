import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F24',
  title: 'Annotation state and export',
  description: 'Annotation state and export.',
  expectedBehavior: 'Save the state, clear it, restore it and export with it.',
  code: "  referenceLines: [{ id: 'goal', value: 70, label: { text: 'Goal' } }], annotations: [{ id: 'n', type: 'text', text: 'Launch', anchor: { category: 'Feb' } }], exportOptions: { includeAnnotations: true, toolbar: ['svg'] }, buttons: [['Save', (c) => { c.dataset.saved = JSON.stringify(c.getAnnotationState()); }], ['Clear', (c) => c.setAnnotationState({ referenceLines: [], annotations: [] })], ['Restore', (c) => c.setAnnotationState(JSON.parse(c.dataset.saved ?? '{}'))]],",
  props: {
    referenceLines: [{ id: 'goal', value: 70, label: { text: 'Goal' } }],
    annotations: [
      { id: 'n', type: 'text', text: 'Launch', anchor: { category: 'Feb' } },
    ],
    exportOptions: { includeAnnotations: true, toolbar: ['svg'] },
    buttons: [
      [
        'Save',
        (c) => {
          c.dataset.saved = JSON.stringify(c.getAnnotationState());
        },
      ],
      [
        'Clear',
        (c) => c.setAnnotationState({ referenceLines: [], annotations: [] }),
      ],
      [
        'Restore',
        (c) => c.setAnnotationState(JSON.parse(c.dataset.saved ?? '{}')),
      ],
    ],
  },
});
