import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F19',
  title: 'Hit-testing that respects z-order, visibility and locks',
  description:
    'Hidden layers cannot be hit; the top card wins; locked cards select but do not move.',
  expectedBehavior:
    'Click the overlap: the top card is selected. Hide its layer and the card below takes the click.',
  controls: [
    {
      name: 'topVisible',
      label: 'Top layer visible',
      type: 'checkbox',
      default: true,
    },
  ],
  init(el) {
    el.addLayer('top');
    el.moveToLayer(['b'], 'top');
  },
  apply: (el, v) => void el.setLayerVisible('top', v.topVisible === true),
  readout: (el) => `selected ${el.getSelection().join(' ') || 'none'}`,
});
