import { saveRemote, serializeLayout, type RemoteBackend } from '@warlockcode/warui-core';
import { dashboardExample, docItems, lines, num, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F21',
  title: 'Remote persistence adapter (async)',
  description: 'Saves go to an async backend with retries for transient errors.',
  expectedBehavior: 'Transient failures are retried with exponential backoff and jitter up to the maximum; the result reports attempts and the delays used. Non-retryable errors fail at once.',
  controls: [num('failures', 'Transient failures first', 2, 0, 6), num('maxRetries', 'Max retries', 3, 0, 6)],
  api: [{ kind: 'Function', name: 'saveRemote', type: '(backend, key, doc, revision, options) => Promise<result>', description: 'Async save with retries.' }, { kind: 'Type', name: 'RemoteBackend', type: '{ get, put }', description: 'Adapter contract for a server.' }],
  code: `await saveRemote(backend, 'dash', doc, revision, { maxRetries: 3, baseDelay: 100 });`,
  render(target, v, doc) {
    let left = Number(v.failures);
    const backend: RemoteBackend = {
      get: async () => undefined,
      put: async (_k, value) => {
        if (left-- > 0) throw { retryable: true };
        return { revision: 2, value };
      },
    };
    const delays: number[] = [];
    target.append(statusLine(doc, 'Saving...'));
    void saveRemote(backend, 'dash', serializeLayout(docItems).document, 1, { maxRetries: Number(v.maxRetries), random: () => 1, sleep: async (ms) => void delays.push(ms) }).then((r) =>
      target.replaceChildren(statusLine(doc, `${r.status} after ${r.attempts} attempts`), lines(doc, 'Backoff delays (ms)', delays.length ? delays.map(String) : ['none'])),
    );
  },
});
