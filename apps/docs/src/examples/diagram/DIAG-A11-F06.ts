import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F06',
  title: 'Assign and move elements between layers',
  description: 'Selected nodes move to another layer.',
  expectedBehavior:
    'Select nodes, press Move to notes: they draw above the default layer and show it in the readout.',
  controls: [],
  init(el) {
    el.addLayer('notes');
    el.select(['a', 'b']);
  },
  readout: (el) =>
    `selected ${el.getSelection().join(' ')} | layers a:${el.getNodeLayer('a')} b:${el.getNodeLayer('b')} c:${el.getNodeLayer('c')}`,
  actions: [
    {
      label: 'Move selection to notes',
      run: (el) => void el.moveToLayer(el.getSelection(), 'notes'),
    },
    {
      label: 'Back to default',
      run: (el) => void el.moveToLayer(el.getSelection(), 'default'),
    },
  ],
});
