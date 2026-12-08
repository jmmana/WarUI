import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F12',
  title:
    'Print media behavior (@media print hides backdrop & expands or hides sheet cleanly)',
  expected:
    'Print the page: the sheet is hidden, or flows inline without a scrim, and returns unchanged.',
  props: { snapPoints: 'half:55%' },
  controls: [
    {
      type: 'select',
      name: 'printMode',
      label: 'Print mode',
      default: 'inline',
      options: [
        { value: 'inline', label: 'inline' },
        { value: 'hide', label: 'hide' },
      ],
    },
  ],
  body: (k) => k.rows(12),
  inside: [['Print preview', (_s, k) => k.doc.defaultView?.print()]],
});
