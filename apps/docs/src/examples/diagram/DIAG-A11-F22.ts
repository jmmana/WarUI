import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F22',
  title: 'Serialization of layers, z-order and locks',
  description: 'saveToJSON keeps layers, node layer, locks and order.',
  expectedBehavior:
    'Save, change things, Load: layers, locks and order come back.',
  controls: [],
  init(el) {
    el.addLayer('notes');
    el.moveToLayer(['b'], 'notes');
    el.setNodeLocked(['c'], true);
    el.arrange('front', ['a']);
  },
  readout: (el) =>
    `layers ${el.layers.map((l) => l.id).join(' ')} | order ${el.model.nodes.map((n) => n.id).join('')} | b on ${el.getNodeLayer('b')}`,
  actions: (() => {
    let saved = '';
    const api = (el: unknown) =>
      el as { saveToJSON(): string; loadFromJSON(doc: string): unknown };
    return [
      { label: 'Save', run: (el) => void (saved = api(el).saveToJSON()) },
      {
        label: 'Delete notes layer',
        run: (el) => void el.removeLayer('notes'),
      },
      {
        label: 'Load saved',
        run: (el) => void (saved && api(el).loadFromJSON(saved)),
      },
    ];
  })(),
});
