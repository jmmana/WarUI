import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F07',
  title: 'Storage adapters and auto-save',
  description:
    'localStorage, sessionStorage, memory or your own async adapter.',
  expectedBehavior:
    'Each change is written once after the delay, as the log shows.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'storage',
      label: 'storage',
      type: 'select',
      default: 'server',
      options: ['localStorage', 'sessionStorage', 'memory', 'server'],
    },
    { name: 'auto', label: 'autoSaveState', type: 'checkbox', default: true },
    { name: 'delay', label: 'stateSaveDelay', type: 'number', default: 500 },
  ],
  sources: apiSources(
    "const adapter = { get: loadFromServer, set: saveToServer, remove: removeFromServer };\nconst api = createPropertyGridApi(grid, {\n  persistState: true,\n  stateKey: 'pg-demo',\n  stateStorage: adapter,\n});\napi.on('stateError', (event) => console.warn(event.operation, event.error));",
  ),
  async render(target, values) {
    let log: (text: string) => void = () => {};
    const saved = new Map<string, string>();
    const later = <T>(value: T) =>
      new Promise<T>((done) => setTimeout(() => done(value), 500));
    const server = {
      get: (key: string) => (log(`get ${key}`), later(saved.get(key))),
      set: (key: string, text: string) => {
        log(`set ${text}`);
        saved.set(key, text);
      },
      remove: (key: string) => void saved.delete(key),
    };
    const kind = String(values['storage']);
    const built = await renderApiGrid(target, {
      persistState: true,
      stateKey: 'pg-demo',
      stateStorage:
        kind === 'server'
          ? server
          : (kind as 'localStorage' | 'sessionStorage' | 'memory'),
      autoSaveState: values['auto'] !== false,
      stateSaveDelay: Number(values['delay']),
    });
    log = built.log;
    addButton(target, 'saveState()', built.api.saveState);
    addButton(target, 'loadState()', built.api.loadState);
  },
};

export default example;
