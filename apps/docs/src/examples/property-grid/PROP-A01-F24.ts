import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F24',
  title: 'Async and lazy values',
  description:
    'descriptor.load gets the value the first time the row opens; a failure offers Retry, closing the row aborts.',
  expectedBehavior:
    'Open a group: a loading row shows, then its children. Group C fails and can be retried.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'latency',
      label: 'Latency (ms)',
      type: 'number',
      default: 800,
      min: 0,
      max: 5000,
    },
    { name: 'fail', label: 'Fail group C', type: 'checkbox', default: true },
    {
      name: 'timeout',
      label: 'loadTimeoutMs',
      type: 'number',
      default: 0,
      min: 0,
      max: 10000,
    },
  ],
  sources: propertyGridSources(
    "grid.descriptors = { users: { load: (signal) => fetch('/users', { signal }).then((r) => r.json()) } };\ngrid.loadTimeoutMs = 5000;\ngrid.retryLoad('users');",
  ),
  async render(target, values) {
    const wait = (result: () => unknown) => (signal: AbortSignal) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          try {
            resolve(result());
          } catch (error) {
            reject(error as Error);
          }
        }, Number(values['latency']));
        signal.addEventListener('abort', () => clearTimeout(timer));
      });
    let show = (_: string) => {};
    const fail = () => {
      if (values['fail']) throw new Error('unavailable');
      return { region: 'eu' };
    };
    await renderPropertyGrid(target, {
      value: { groupA: null, groupB: null, groupC: null },
      descriptors: {
        groupA: { load: wait(() => ({ users: 12, active: true })) },
        groupB: { load: wait(() => ({ plan: 'pro' })) },
        groupC: { load: wait(fail) },
      },
      loadTimeoutMs: Number(values['timeout']),
      onLoadError: ({ path, error }) =>
        show(`onLoadError ${path.join('.')}: ${String(error)}`),
    });
    show = addPanel(target, 'Errors', true);
  },
};

export default example;
