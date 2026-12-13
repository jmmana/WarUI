import { diagramMinimapSnapshotKey, diagramThrottle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F08',
  title: 'Minimap performance',
  description: 'diagramThrottle() and a snapshot key avoid needless redraws.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let t = 0; const calls: number[] = []; const f = diagramThrottle((n: number) => calls.push(n), 100, () => t); f(1); t = 50; f(2); t = 120; f(3); return { calls, key: diagramMinimapSnapshotKey([{ x: 0, y: 0, width: 10, height: 10 }]) }; })());
  },
});
