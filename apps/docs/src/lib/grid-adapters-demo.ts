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
export type Framework = 'web-component' | 'react';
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

export const harnesses: Record<
  Framework,
  (parent: HTMLElement) => GridAdapterHarness
> = {
  'web-component': webComponent,
  react,
};

export type { MountedGridAdapter };
