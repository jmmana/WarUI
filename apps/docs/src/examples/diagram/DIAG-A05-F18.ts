import { diagramCreateNote, diagramResizeNote } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F18',
  title: 'Sticky notes',
  description: 'diagramCreateNote() and diagramResizeNote() create colour-token notes with a minimum size.',
  expectedBehavior: 'Pick a colour token and resize the note below its minimum.',
  controls: [{ name: 'colour', label: 'Colour index', type: 'number', default: 1, min: 0, max: 3 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const note = diagramResizeNote(diagramCreateNote('note1', { x: 20, y: 20 }, Number(values.colour)), { width: 30, height: 200 });
    out.textContent = `${note.colorToken}: ${note.width}x${note.height}`;
  },
});
