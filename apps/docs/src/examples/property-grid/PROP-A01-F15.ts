import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F15',
  title: 'External changes and refresh',
  description:
    'autoRefresh none keeps what was read until refresh(); interval reads on each tick. conflictPolicy guards the text being typed.',
  expectedBehavior:
    'The object changes every 2 seconds. With prompt, type in load and let it change: both values are offered.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'refresh',
      label: 'autoRefresh',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'none' },
        { value: 'reference', label: 'reference' },
        { value: 'interval', label: 'interval' },
      ],
    },
    {
      name: 'conflict',
      label: 'conflictPolicy',
      type: 'select',
      default: 'keepEdit',
      options: [
        { value: 'keepEdit', label: 'keepEdit' },
        { value: 'takeExternal', label: 'takeExternal' },
        { value: 'prompt', label: 'prompt' },
      ],
    },
    {
      name: 'simulate',
      label: 'Simulate updates every 2 seconds',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.autoRefresh = 'none';\ngrid.refresh();\ngrid.conflictPolicy = 'prompt';\ngrid.onConflict = ({ path, mine, theirs }) => console.log(path, mine, theirs);",
  ),
  async render(target, values) {
    const server = { load: 10, status: 'ok' };
    const grid = await renderPropertyGrid(target, {
      value: server,
      autoRefresh: values['refresh'] as 'none' | 'reference' | 'interval',
      refreshIntervalMs: 2000,
      conflictPolicy: values['conflict'] as
        'keepEdit' | 'takeExternal' | 'prompt',
    });
    const change = () => {
      server.load += 1;
      grid.value = server;
    };
    addButton(target, 'refresh()', () => grid.refresh());
    addButton(target, 'Change load from outside', change);
    if (!values['simulate']) return;
    const timer = setInterval(() => {
      if (!grid.isConnected) return clearInterval(timer);
      change();
    }, 2000);
  },
};

export default example;
