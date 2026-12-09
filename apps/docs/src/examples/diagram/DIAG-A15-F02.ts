import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const node = (id: string, x: number) => ({ id, type: 'process', x, y: 40, width: 120, height: 48, data: { label: id } });
const valid = {
  version: 1,
  model: {
    nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((id, i) => node(id, i * 150)),
    connectors: [{ id: 'ab', source: { nodeId: 'A' }, target: { nodeId: 'B' } }],
  },
};
const samples: Record<string, string> = {
  valid: JSON.stringify(valid, null, 1),
  broken: JSON.stringify({ ...valid, model: { nodes: [node('A', 0)], connectors: [{ id: 'x', source: { nodeId: 'A' }, target: { nodeId: 'nope' } }] } }, null, 1),
  malformed: '{ "version": 1, "model": ',
};

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F02',
  title: 'Load diagram from JSON with validation',
  description: 'loadFromJSON(doc, { mode, strict }) validates first; invalid documents leave the canvas unchanged and list every error with its JSON path.',
  expectedBehavior:
    'A valid document renders. An invalid one changes nothing and shows errors with path and reason.',
  controls: [
    { name: 'mode', label: 'Mode', type: 'select', default: 'replace', options: [{ value: 'replace', label: 'replace' }, { value: 'merge', label: 'merge' }] },
    { name: 'strict', label: 'Strict validation', type: 'checkbox', default: false },
    { name: 'sample', label: 'Sample', type: 'select', default: 'valid', options: [{ value: 'valid', label: 'valid' }, { value: 'broken', label: 'broken reference' }, { value: 'malformed', label: 'malformed' }] },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    const area = doc.createElement('textarea');
    area.rows = 8;
    area.setAttribute('aria-label', 'Diagram JSON');
    area.style.cssText = 'width:100%;font:12px monospace';
    area.value = samples[String(values.sample)] ?? samples.valid!;
    const load = doc.createElement('button');
    load.type = 'button';
    load.textContent = 'Load';
    const errors = doc.createElement('ul');
    errors.setAttribute('aria-label', 'Load errors');
    load.addEventListener('click', () => {
      const result = element.loadFromJSON(area.value, {
        mode: values.mode === 'merge' ? 'merge' : 'replace',
        strict: values.strict === true,
      });
      errors.replaceChildren(
        ...result.errors.map((e) => {
          const li = doc.createElement('li');
          li.textContent = `${e.path}: ${e.message}`;
          return li;
        }),
      );
    });
    target.append(area, load, errors);
    element.loadFromJSON(samples.valid!);
  },
});
