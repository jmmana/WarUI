import { sanitizeGridImport } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `sanitizeGridImport(json, { dangerousKeys: 'rename', maxRows: 1000, maxBytes: 1_000_000, onImportRejected });`;
const deep = `${'{"a":'.repeat(60)}1${'}'.repeat(60)}`;
const feeds: Record<string, string> = {
  clean: '[{"id":"1","name":"Ada"},{"id":"2","name":"Grace"}]',
  polluting:
    '[{"id":"1","__proto__":{"polluted":true}},{"id":"2","constructor":{"prototype":{"polluted":true}}}]',
  oversized: JSON.stringify(
    Array.from({ length: 50 }, (_, i) => ({
      id: String(i),
      note: 'x'.repeat(200),
    })),
  ),
  nested: `[{"id":"1","data":${deep}}]`,
};

export default {
  featureId: 'GRID-A29-F15',
  title: 'Robust data import and prototype pollution guards',
  description:
    'Untrusted rows are copied with own properties only, with row, size and depth limits.',
  expectedBehavior:
    'The pollution indicator stays no for every feed. Oversized and too-deep feeds are rejected with a reason. Renamed keys get a safe prefix.',
  controls: [
    {
      name: 'feed',
      label: 'Feed',
      type: 'select',
      default: 'polluting',
      options: Object.keys(feeds).map((k) => ({ label: k, value: k })),
    },
    {
      name: 'mode',
      label: 'Dangerous keys',
      type: 'select',
      default: 'reject',
      options: [
        { label: 'Reject', value: 'reject' },
        { label: 'Rename', value: 'rename' },
      ],
    },
    {
      name: 'maxRows',
      label: 'Max rows',
      type: 'number',
      default: 100,
      min: 1,
      max: 1000,
    },
    {
      name: 'maxBytes',
      label: 'Max bytes',
      type: 'number',
      default: 4000,
      min: 100,
      max: 100000,
    },
  ],
  api: [
    { kind: 'Method', name: 'sanitizeGridImport' },
    { kind: 'Method', name: 'sanitizeGridTransaction' },
    { kind: 'Property', name: 'importOptions.maxRows' },
    { kind: 'Property', name: 'importOptions.maxBytes' },
    { kind: 'Property', name: 'importOptions.dangerousKeys' },
    { kind: 'Property', name: 'onImportRejected' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const result = sanitizeGridImport(feeds[String(values.feed)] ?? '[]', {
      maxRows: Number(values.maxRows),
      maxBytes: Number(values.maxBytes),
      maxDepth: 8,
      dangerousKeys: values.mode as 'reject' | 'rename',
    });
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.textContent = result.ok
      ? `Imported ${result.rows.length} rows. Renamed keys: ${result.renamed.map((r) => `${r.from} to ${r.to}`).join(', ') || 'none'}.`
      : `${result.message} (${result.code})`;
    const polluted = doc.createElement('p');
    polluted.textContent = `Object.prototype polluted? ${'polluted' in {} ? 'yes' : 'no'}`;
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Imported rows');
    out.textContent = result.ok
      ? JSON.stringify(result.rows, null, 2).slice(0, 800)
      : '';
    host.append(status, polluted, out);
  },
} satisfies Example;
