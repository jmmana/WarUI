import { resolveStorageKey } from '@warlockcode/warui-core';
import { dashboardExample, lines } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F10',
  title: 'Storage key namespacing and scopes',
  description: 'Keys combine a namespace with scope segments such as user and workspace, escaped so values cannot collide.',
  expectedBehavior: 'The key is deterministic. A separator inside a segment is percent-escaped, so ["a:b"] and ["a","b"] never produce the same key.',
  controls: [{ name: 'namespace', label: 'Namespace', type: 'text', default: 'dash' }, { name: 'user', label: 'User', type: 'text', default: 'ana:admin' }, { name: 'workspace', label: 'Workspace', type: 'text', default: 'sales' }],
  api: [{ kind: 'Function', name: 'resolveStorageKey', type: '(namespace, scope[]) => string', description: "Separator ':'; ':' and '%' are escaped." }],
  code: `resolveStorageKey('dash', ['ana:admin', 'sales']); // dash:ana%3Aadmin:sales`,
  render(target, v, doc) {
    const key = resolveStorageKey(String(v.namespace), [String(v.user), String(v.workspace)]);
    const a = resolveStorageKey('x', ['a:b']);
    const b = resolveStorageKey('x', ['a', 'b']);
    target.append(lines(doc, 'Keys', [`Key: ${key}`, `["a:b"] -> ${a}`, `["a","b"] -> ${b}`, a === b ? 'Collision' : 'No collision']));
  },
});
