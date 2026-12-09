import { restoreLayout, validateLayoutDocument } from '@warlockcode/warui-core';
import { dashboardExample, docItems, lines, sel } from '../../lib/dashboard-demo.js';

const bad = '{"version":2,"panels":[{"id":"a","x":0,"y":0,"w":4,"h":2},{"id":"a","x":1.5,"y":0,"w":0,"h":1},{"x":0,"y":0,"w":1,"h":1}]}';

export default dashboardExample({
  featureId: 'DASH-A06-F14',
  title: 'Schema validation with safe fallback',
  description: 'Documents are validated before they are applied; errors carry a JSON pointer and a stable code.',
  expectedBehavior: 'Duplicate ids, non-integer coordinates, empty sizes and missing fields are all reported. Fallback default restores defaultLayout, lastGood keeps the previous document, throw raises.',
  controls: [{ name: 'json', label: 'Document', type: 'text', default: bad }, sel('fallback', 'Fallback', ['default', 'lastGood', 'throw'])],
  api: [{ kind: 'Function', name: 'validateLayoutDocument', type: '(input) => { valid, errors[] }', description: 'Pure validation.' }],
  code: `validateLayoutDocument(doc).errors; // [{ path: '/panels/1/id', code: 'duplicate-id' }]`,
  render(target, v, doc) {
    let json: unknown = String(v.json);
    try { json = JSON.parse(String(v.json)); } catch { /* keep text */ }
    const check = validateLayoutDocument(json);
    let source = '';
    try {
      source = restoreLayout(String(v.json), { fallback: v.fallback as 'default', defaultPanels: [...docItems], lastGood: docItems.slice(0, 2).map((p) => ({ ...p })) }).source;
    } catch (error) { source = `threw ${(error as Error).name}`; }
    target.append(lines(doc, 'Errors', check.errors.length ? check.errors.map((e) => `${e.path || '(root)'}: ${e.code}`) : ['valid']), lines(doc, 'Applied', [source]));
  },
});
