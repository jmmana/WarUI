import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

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
    let plugin: HTMLInputElement | undefined;
    let warning: HTMLOutputElement | undefined;
    const counts = { listeners: 0, observers: 0, timers: 0, plugins: 0 };
    const mount = (rows: number) => {
      const api = createPeopleGrid(rows);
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
      if (plugin?.checked) {
        track('plugins', () => {
          if (warning)
            warning.value =
              'Development warning: released the forgotten resource from sample-plugin.';
        });
      }
      return api;
    };
    let current = mount(500);
    const demo = mountGridDemo(target, { grid: current });
    const status = demo.output('Tracked resources', '', 'Resources');
    warning = demo.output('Disposal warning', '', 'Resources');
    plugin = demo.toggle('Attach misbehaving plugin', false, () => {
      current.dispose();
      current = mount(500);
      demo.setGrid(current);
      update();
    });
    const update = () => {
      status.value = Object.entries(counts)
        .map(([key, value]) => `${key}: ${value}`)
        .join(', ');
    };
    demo.button('Mount and unmount 100 grids', () => {
      current.dispose();
      for (let index = 0; index < 100; index++) mount(20).dispose();
      update();
    });
    demo.button('Dispose', () => {
      current.dispose();
      update();
    });
    update();
  },
} satisfies Example;
