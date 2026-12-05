import {
  defineWarGridView,
  type GridAdapter,
  type GridAdapterHarness,
  type GridAdapterProps,
  type GridConformanceRow,
  type MountedGridAdapter,
  type WarGridViewElement,
} from '@warlockcode/warui-core';

/** GRID-A01-F27 demo: one harness per framework, all mounting the same thin adapters. */
export type Framework = 'web-component' | 'react' | 'vue' | 'angular';
type Props = GridAdapterProps<GridConformanceRow>;
type Adapter = GridAdapter<GridConformanceRow>;

const KEYS = [
  'rows',
  'columns',
  'getRowId',
  'sort',
  'pageSize',
  'pageIndex',
  'selectionMode',
  'selection',
  'label',
] as const;

function box(parent: HTMLElement): HTMLElement {
  const element = parent.ownerDocument.createElement('div');
  parent.append(element);
  return element;
}

function webComponent(parent: HTMLElement): GridAdapterHarness {
  return {
    name: 'Web Component',
    mount(props) {
      const tag = defineWarGridView();
      const element = parent.ownerDocument.createElement(
        tag,
      ) as WarGridViewElement;
      Object.assign(element, props);
      parent.append(element);
      return Promise.resolve({
        container: element,
        adapter: element.adapter as unknown as Adapter,
        update(next) {
          for (const key of KEYS)
            (element as unknown as Record<string, unknown>)[key] = next[key];
          return Promise.resolve();
        },
        unmount() {
          element.remove();
          return Promise.resolve();
        },
      });
    },
  };
}

function react(parent: HTMLElement): GridAdapterHarness {
  return {
    name: 'React',
    async mount(props) {
      const [{ useWarGrid }, React, { createRoot }, { flushSync }] =
        await Promise.all([
          import('@warlockcode/warui-react'),
          import('react'),
          import('react-dom/client'),
          import('react-dom'),
        ]);
      const container = box(parent);
      let adapter: Adapter | undefined;
      function Host({ options }: { options: Props }) {
        const grid = useWarGrid(options);
        React.useLayoutEffect(() => {
          adapter ??= grid.adapter;
        });
        return React.createElement('div', { ref: grid.ref });
      }
      const root = createRoot(container);
      // flushSync commits synchronously, so the adapter sees the props at once.
      const render = (options: Props) => {
        flushSync(() =>
          root.render(
            React.createElement(
              React.StrictMode,
              null,
              React.createElement(Host, { options }),
            ),
          ),
        );
        return Promise.resolve();
      };
      await render(props);
      if (!adapter) throw new Error('React did not commit');
      return {
        container,
        adapter,
        update: render,
        unmount() {
          flushSync(() => root.unmount());
          container.remove();
          return Promise.resolve();
        },
      };
    },
  };
}

function vue(parent: HTMLElement): GridAdapterHarness {
  return {
    name: 'Vue',
    async mount(props) {
      const [
        { WarGrid },
        { createApp, defineComponent, h, nextTick, ref, shallowRef },
      ] = await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const container = box(parent);
      const state = shallowRef<Props>(props);
      const grid = ref<{ adapter: Adapter }>();
      const app = createApp(
        defineComponent({
          setup: () => () => h(WarGrid, { ...state.value, ref: grid } as never),
        }),
      );
      app.mount(container);
      await nextTick();
      const adapter = grid.value?.adapter;
      if (!adapter) throw new Error('Vue did not expose the adapter');
      return {
        container,
        adapter,
        async update(next) {
          state.value = next;
          await nextTick();
        },
        unmount() {
          app.unmount();
          container.remove();
          return Promise.resolve();
        },
      };
    },
  };
}

let angularHosts = 0;
function angular(parent: HTMLElement): GridAdapterHarness {
  return {
    name: 'Angular',
    async mount(props) {
      await import('@angular/compiler');
      const [
        { WarGridModule },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      const selector = `grid-adapter-angular-host-${++angularHosts}`;
      class Host {
        readonly p = signal<Props>(props);
        adapter?: Adapter;
      }
      Component({
        selector,
        standalone: true,
        imports: [WarGridModule],
        template: `<war-grid-view-angular [rows]="p().rows" [columns]="p().columns"
          [getRowId]="p().getRowId" [sort]="p().sort" [pageSize]="p().pageSize"
          [pageIndex]="p().pageIndex" [selectionMode]="p().selectionMode"
          [selection]="p().selection" [label]="p().label"
          (gridReady)="adapter = $event" />`,
      })(Host);
      const container = parent.ownerDocument.createElement(selector);
      parent.append(container);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      const ref = app.bootstrap(Host, container);
      // Run change detection now instead of waiting for the zone-less scheduler.
      app.tick();
      let adapter: Adapter | undefined;
      for (let i = 0; i < 100 && !adapter; i++) {
        try {
          adapter = ref.instance.adapter;
        } catch {
          // Not created yet.
        }
        if (!adapter) await new Promise((resolve) => setTimeout(resolve, 10));
      }
      if (!adapter) throw new Error('Angular did not create the adapter');
      return {
        container,
        adapter,
        update(next) {
          ref.instance.p.set(next);
          app.tick();
          return Promise.resolve();
        },
        unmount() {
          app.destroy();
          container.remove();
          return Promise.resolve();
        },
      };
    },
  };
}

export const harnesses: Record<
  Framework,
  (parent: HTMLElement) => GridAdapterHarness
> = {
  'web-component': webComponent,
  react,
  vue,
  angular,
};

export type { MountedGridAdapter };
