import { exportLayoutFile, importLayoutFile, serializeLayout } from '@warlockcode/warui-core';
import { dashboardExample, docItems, lines, pre, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F20',
  title: 'Import and export layout files',
  description: 'A layout can be exported as a JSON file and imported again with validation.',
  expectedBehavior: 'Export produces a named JSON file. Import validates the content and reports errors without changing the dashboard.',
  controls: [sel('source', 'Import', ['exported file', 'broken file', 'not json'])],
  api: [{ kind: 'Function', name: 'exportLayoutFile / importLayoutFile', type: '(doc) => file / (text) => { document, errors }', description: 'File round trip.' }],
  code: `const file = exportLayoutFile(doc); // { filename, mime, content }
const { document, errors } = importLayoutFile(text);`,
  render(target, v, doc) {
    const file = exportLayoutFile(serializeLayout(docItems).document);
    const text = v.source === 'exported file' ? file.content : v.source === 'broken file' ? '{"version":2,"panels":[{"id":"a"}]}' : 'oops';
    const r = importLayoutFile(text);
    target.append(lines(doc, 'Export', [`${file.filename} (${file.mime}, ${file.content.length} bytes)`]), lines(doc, 'Import', r.document ? [`OK: ${r.document.panels.length} panels`] : r.errors.map((e) => `${e.path || '(root)'}: ${e.code}`)), pre(doc, 'File', file.content.slice(0, 200)));
  },
});
