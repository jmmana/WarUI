import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const observer = new ResizeObserver(onResize);
observer.observe(container);
api.onDispose(() => observer.disconnect());
api.dispose();`;

export default {
  featureId: 'GRID-A01-F09',
  title: 'Grid resource disposal',
  description: 'Track browser resources as grids mount and unmount.',
  expectedBehavior:
    'After 100 cycles counts return to zero. Disposal also releases resources owned by a plugin that did not clean up itself.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'dispose',
      description:
        'Runs registered cleanups in reverse order and aggregates failures.',
    },
    {
      kind: 'Method',
      name: 'onDispose',
      description:
        'Registers a cleanup and returns an idempotent unregister function.',
    },
    {
      kind: 'Method',
      name: 'isDisposed',
      description: 'Remains readable after dispose.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const counts = { listeners: 0, observers: 0, timers: 0, plugins: 0 };
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Tracked resources');
    const warning = doc.createElement('p');
    warning.setAttribute('role', 'status');
    const plugin = doc.createElement('input');
    plugin.type = 'checkbox';
    const toggle = doc.createElement('label');
    toggle.append(plugin, ' Attach misbehaving plugin');
    const update = () => {
      status.value = Object.entries(counts)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
    };
    const mount = () => {
      const api = createGrid({ rows: [], columns: [] });
      const track = (key: keyof typeof counts, release: () => void) => {
        counts[key]++;
        api.onDispose(() => {
          release();
          counts[key]--;
        });
      };
      const resize = new ResizeObserver(() => undefined);
      resize.observe(target);
      track('observers', () => resize.disconnect());
      const intersection = new IntersectionObserver(() => undefined);
      intersection.observe(target);
      track('observers', () => intersection.disconnect());
      const onResize = () => undefined;
      window.addEventListener('resize', onResize);
      track('listeners', () => window.removeEventListener('resize', onResize));
      const timer = setInterval(() => undefined, 1000);
      track('timers', () => clearInterval(timer));
      if (plugin.checked) {
        track('plugins', () => {
          warning.textContent =
            'Development warning: released the forgotten resource from sample-plugin.';
        });
      }
      return api;
    };
    let current = mount();
    plugin.addEventListener('change', () => {
      current.dispose();
      current = mount();
      update();
    });
    target.append(
      toggle,
      action(doc, 'Mount and unmount 100 grids', () => {
        current.dispose();
        for (let index = 0; index < 100; index++) mount().dispose();
        update();
      }),
      action(doc, 'Dispose', () => {
        current.dispose();
        update();
      }),
      status,
      warning,
    );
    update();
  },
} satisfies Example;
