import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F10',
  title: 'Keyboard nudging',
  description:
    'Alt+Arrow moves the selection by nudgeStep; Shift makes it ten times larger.',
  expectedBehavior:
    'Select cards, press Alt+Arrow with the diagram focused, or use the buttons.',
  controls: [
    { name: 'nudgeStep', label: 'Nudge step', type: 'number', default: 10 },
  ],
  init(el) {
    el.select(['b']);
  },
  apply: (el, v) => {
    el.nudgeStep = Number(v.nudgeStep);
  },
  readout: (el) =>
    `b at ${el.model.getNode('b')?.x},${el.model.getNode('b')?.y}`,
  actions: [
    { label: 'Nudge right', run: (el) => void el.nudge(el.nudgeStep, 0) },
    { label: 'Nudge down', run: (el) => void el.nudge(0, el.nudgeStep) },
  ],
});
