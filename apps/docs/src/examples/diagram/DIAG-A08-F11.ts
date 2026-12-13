import { diagramShapeFromDrag, diagramToolInitial, diagramToolPickSymbol, diagramToolSet } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F11',
  title: 'Shape tool',
  description: 'diagramShapeFromDrag() creates a rectangle of the dragged size and the tool takes the palette symbol.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramShapeFromDrag({ x: 10, y: 10 }, { x: 110, y: 70 }), diagramToolPickSymbol(diagramToolSet(diagramToolInitial(), 'shape'), 'diamond').shapeType]);
  },
});
