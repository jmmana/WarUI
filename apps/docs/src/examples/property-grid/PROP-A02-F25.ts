import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const PEOPLE = ['ana', 'bruno', 'carla', 'dario'];

/** Answers after `ms`, unless the grid stops waiting. */
const wait = <T>(value: T, ms: number, signal: AbortSignal, fails = false) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (fails) reject(new Error('The server did not answer'));
      else resolve(value);
    }, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new Error('Aborted'));
    });
  });

const example: Example = {
  featureId: 'PROP-A02-F25',
  title: 'Descriptors and options that arrive later',
  description:
    'descriptorProviders load descriptors, all at once or one by one with progressiveDescriptors. descriptor.optionsProvider receives the typed text and an AbortSignal when the editor gets the focus. A failure fires war-descriptor-load-error and offers Retry; answers for another object are dropped.',
  expectedBehavior:
    'The fields get their labels after a moment. Focusing Assignee shows a spinner and then the people. A simulated failure shows Retry, and the other rows keep working.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'latency',
      label: 'Latency (ms)',
      type: 'number',
      default: 1500,
    },
    { name: 'fails', label: 'Simulate a failure', type: 'boolean' },
    { name: 'cache', label: 'Cache options', type: 'boolean', default: true },
  ],
  sources: propertyGridSources(
    "grid.descriptorProviders = [\n  (signal) => fetch('/fields.json', { signal }).then((r) => r.json()),\n];\ngrid.descriptors = {\n  assignee: {\n    optionsProvider: (search, signal) =>\n      fetch(`/users?q=${search}`, { signal }).then((r) => r.json()),\n  },\n};\ngrid.value = { assignee: 'ana', title: 'Release' };",
  ),
  async render(target, values) {
    const latency = Math.max(0, Number(values['latency'] ?? 1500) || 0);
    let fails = Boolean(values['fails']);
    let show: (text: string) => void = () => undefined;
    const grid = await renderPropertyGrid(
      target,
      {
        descriptorProviders: [
          (signal: AbortSignal) =>
            wait(
              { title: { label: 'Task title' } },
              latency,
              signal,
              // Only the first try fails, so that Retry can succeed.
              fails,
            ).finally(() => (fails = false)),
        ],
        descriptors: {
          assignee: {
            label: 'Assignee',
            cacheOptions: values['cache'] !== false,
            optionsProvider: (search: string, signal: AbortSignal) =>
              wait(
                PEOPLE.filter((one) => one.includes(search)),
                latency,
                signal,
              ),
          },
        },
        value: { assignee: 'ana', title: 'Release' },
      },
      {
        'war-descriptor-load-error': () => show('A request failed'),
      },
    );
    show = addPanel(target, 'Requests', true);
    addButton(target, 'Change the object', () => {
      grid.value = { assignee: 'carla', title: 'Review' };
    });
  },
};

export default example;
