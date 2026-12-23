import type { Example } from '../../lib/examples.js';
import { askServer } from '../../lib/form-async-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a03f17', 'Username', 'username')}
<p>Requests: <output data-runs>0</output></p>`;

const example: Example = {
  featureId: 'FORM-A03-F17',
  title: 'Cached answers',
  description:
    'asyncCache { ttlMs, maxEntries, key } reuses an answer by value, per field and validator; failures and timeouts are never kept. A check of a value already on its way shares that request. clearAsyncCache(field) forgets, war-form-async-cache-hit fires on reuse, and asyncCache: false in fields[path] opts a validator that reads other fields out.',
  expectedBehavior:
    'A value typed again shows its result at once and the request count stays. After the time limit it asks again.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'cache', label: 'caching', type: 'checkbox', default: true },
    {
      name: 'ttl',
      label: 'ttlMs',
      type: 'number',
      default: 30000,
      min: 0,
      max: 60000,
    },
  ],
  sources: demoSources(
    fields,
    'form.asyncCache = { ttlMs: 30000, key: (value) => String(value).toLowerCase() };\nform.clearAsyncCache();',
  ),
  async render(target, values) {
    let runs = 0;
    await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'change',
        asyncCache: values['cache'] !== false && {
          ttlMs: Number(values['ttl'] ?? 30000),
          key: (value: unknown) => String(value).toLowerCase(),
        },
        asyncValidators: {
          username: (
            value: unknown,
            _context: unknown,
            signal: AbortSignal,
          ) => {
            target.querySelector('[data-runs]')!.textContent = String(++runs);
            return askServer(value, 200, signal);
          },
        },
      },
      actions: { 'Clear cache': (form) => form.clearAsyncCache?.() },
      panel: (form) => ({ errors: form.getErrors() }),
    });
  },
};

export default example;
