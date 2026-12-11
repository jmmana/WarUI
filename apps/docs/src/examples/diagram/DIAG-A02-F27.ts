import { diagramParseNodeContent, diagramSerializeNodeContent } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F27',
  title: 'Shape serialization round trip',
  description: 'diagramSerializeNodeContent() and diagramParseNodeContent() round trip shape, style, icon and image references.',
  expectedBehavior: 'The readout reports whether parsing the serialized text gives the original content.',
  controls: [{ name: 'fit', label: 'Image fit', type: 'select', default: 'cover', options: ['contain', 'cover', 'fill', 'none'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const content = { shape: 'ellipse', classes: ['avatar'], flipX: true, image: { src: '/people/ada.png', fit: values.fit as 'cover' } };
    const text = diagramSerializeNodeContent(content);
    out.textContent = `${text.length} bytes; round trip equal: ${JSON.stringify(diagramParseNodeContent(text)) === JSON.stringify(content)}`;
  },
});
