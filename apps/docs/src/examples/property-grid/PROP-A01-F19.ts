import type { WarPropertyGrid } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F19',
  title: 'Proxy binding',
  description:
    'proxyMode passthrough reads and writes through the proxy; snapshot reads it once and writes through set.',
  expectedBehavior:
    'Each commit hits the set trap once, and the trap log shows it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'proxyMode',
      type: 'select',
      default: 'passthrough',
      options: [
        { value: 'passthrough', label: 'passthrough' },
        { value: 'snapshot', label: 'snapshot' },
      ],
    },
    {
      name: 'notify',
      label: 'notifyVia',
      type: 'select',
      default: 'grid',
      options: [
        { value: 'grid', label: 'grid' },
        { value: 'proxy', label: 'proxy' },
      ],
    },
    { name: 'log', label: 'Show trap log', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.value = reactive;\ngrid.proxyMode = 'passthrough';\ngrid.notifyVia = 'proxy'; // then call grid.refresh()",
  ),
  async render(target, values) {
    let log = (_: string) => {};
    let grid: WarPropertyGrid | undefined;
    const reactive = new Proxy(
      { title: 'Reactive', count: 1 },
      {
        set(object, key, value) {
          if (values['log'])
            log(`set ${String(key)} = ${String(value)} (watcher)`);
          const done = Reflect.set(object, key, value);
          if (values['notify'] === 'proxy')
            queueMicrotask(() => grid?.refresh());
          return done;
        },
      },
    );
    grid = await renderPropertyGrid(target, {
      value: reactive,
      proxyMode: values['mode'] as 'passthrough' | 'snapshot',
      notifyVia: values['notify'] as 'grid' | 'proxy',
    });
    log = addPanel(target, 'Trap log', true);
  },
};

export default example;
