import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A11-F23',
  title: 'Cancelable before events for arrangement and locking',
  description: 'war-before-arrange and war-before-layer-* can be cancelled.',
  expectedBehavior: 'With Block on, arrange and layer buttons do nothing.',
  controls: [
    { name: 'block', label: 'Block', type: 'checkbox', default: true },
  ],
  init(el) {
    el.select(['b']);
    el.addLayer('notes');
  },
  apply: (el, v) => {
    const anyEl = el as unknown as { __block?: boolean; __wired?: boolean };
    anyEl.__block = v.block === true;
    if (anyEl.__wired) return;
    anyEl.__wired = true;
    for (const name of [
      'war-before-arrange',
      'war-before-layer-change',
      'war-before-node-move',
    ])
      el.addEventListener(name, (event) => {
        if (anyEl.__block) event.preventDefault();
      });
  },
  readout: (el) =>
    `order ${el.model.nodes.map((n) => n.id).join('')} | notes ${el.layers.find((l) => l.id === 'notes')?.visible ? 'visible' : 'hidden'}`,
  actions: [
    { label: 'Bring to front', run: (el) => void el.arrange('front') },
    {
      label: 'Hide notes',
      run: (el) => void el.setLayerVisible('notes', false),
    },
    { label: 'Nudge', run: (el) => void el.nudge(20, 0) },
  ],
});
