import { diagramAnnotationAria } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F24',
  title: 'Accessible label semantics',
  description: 'diagramAnnotationAria() maps a note or callout to a role, name and description.',
  expectedBehavior: 'Change the text; the accessible name follows it.',
  controls: [{ name: 'text', label: 'Note text', type: 'text', default: 'Verify limits' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const a = diagramAnnotationAria({ kind: 'note', text: String(values.text) }, { name: el.model.nodes[0]!.id });
    out.textContent = `role ${a.role}; name "${a.label}"; ${a.description}; live ${a.live}`;
  },
});
