import { diagramCreateNote, diagramParseRichText, diagramRestoreAnnotations, diagramSerializeAnnotations } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F27',
  title: 'Label and annotation serialization',
  description: 'diagramSerializeAnnotations() and diagramRestoreAnnotations() round trip notes and rich runs in versioned JSON.',
  expectedBehavior: 'The readout confirms the restored data equals the original.',
  controls: [{ name: 'text', label: 'Label markup', type: 'text', default: '<b>Bold</b> label' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const note = diagramCreateNote('n1', { x: 5, y: 6 });
    const labels = { n0: diagramParseRichText(String(values.text)) };
    const back = diagramRestoreAnnotations(diagramSerializeAnnotations([note], labels));
    out.textContent = `restored ${back.annotations.length} note, ${back.labels.n0!.length} runs; equal: ${JSON.stringify(back) === JSON.stringify({ annotations: [note], labels })}`;
  },
});
