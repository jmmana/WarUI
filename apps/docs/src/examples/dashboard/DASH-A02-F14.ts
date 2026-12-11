import { dashboardLoadContent } from '@warlockcode/warui-core';
import {
  dashboardExample,
  lines,
  sel,
  statusLine,
} from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F14',
  title: 'Async Content with Loading, Error and Empty States',
  description: 'Async content reports loading, ready, empty or error.',
  expectedBehavior:
    'The state callback sees loading first, then exactly one final state.',
  controls: [sel('result', 'Result', ['data', 'empty', 'error'])],
  api: [
    {
      kind: 'Function',
      name: 'dashboardLoadContent',
      type: '(load, onState) => Promise<state>',
      description: 'Drives the state machine.',
    },
  ],
  code: `await dashboardLoadContent(load, (s) => render(s));`,
  async render(target, v, doc) {
    const seen: string[] = [];
    const f = await dashboardLoadContent<number[]>(
      () =>
        v.result === 'error'
          ? Promise.reject(new Error('Request failed'))
          : Promise.resolve(v.result === 'empty' ? [] : [1, 2]),
      (s) => void seen.push(s.status),
    );
    target.append(
      lines(doc, 'States', seen),
      statusLine(doc, JSON.stringify(f)),
    );
  },
});
