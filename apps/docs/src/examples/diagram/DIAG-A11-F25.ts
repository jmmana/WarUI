import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F25',
  title: 'Layer solo and isolation mode',
  description: 'Solo shows one layer and hides the rest.',
  expectedBehavior: 'Choosing a layer isolates it; none shows everything.',
  controls: [
    {
      name: 'solo',
      label: 'Solo layer',
      type: 'select',
      default: 'notes',
      options: [
        { value: 'none', label: 'none' },
        { value: 'default', label: 'default' },
        { value: 'notes', label: 'notes' },
        { value: 'marks', label: 'marks' },
      ],
    },
  ],
  init(el) {
    el.addLayer('notes');
    el.addLayer('marks');
    el.moveToLayer(['b', 'c'], 'notes');
    el.moveToLayer(['d', 'e'], 'marks');
  },
  apply: (el, v) => {
    el.soloLayer = v.solo === 'none' ? undefined : String(v.solo);
  },
  readout: (el) => `solo ${el.soloLayer ?? 'none'}`,
});
