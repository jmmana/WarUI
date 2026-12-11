import { createDiagramLayersExample } from '../../lib/diagram-layers-example.js';

export default createDiagramLayersExample({
  featureId: 'DIAG-A07-F25',
  title: 'Edge auto-scroll while dragging',
  description: 'Dragging near the edge pans the view.',
  expectedBehavior: 'Drag a card to the edge of the canvas: the view follows.',
  controls: [
    { name: 'autoPan', label: 'Auto pan', type: 'checkbox', default: true },
    { name: 'speed', label: 'Max speed', type: 'number', default: 20 },
  ],
  apply: (el, v) => {
    const view = el as unknown as {
      autoPanEnabled: boolean;
      autoPanMaxSpeed: number;
    };
    view.autoPanEnabled = v.autoPan === true;
    view.autoPanMaxSpeed = Number(v.speed);
  },
  readout: (el) =>
    `view ${Math.round(el.viewport.x)},${Math.round(el.viewport.y)}`,
});
