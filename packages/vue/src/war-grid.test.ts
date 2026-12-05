import {
  createApp,
  defineComponent,
  h,
  KeepAlive,
  nextTick,
  ref,
  shallowRef,
} from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import {
  gridConformanceProps,
  runGridAdapterConformance,
  type GridAdapter,
  type GridAdapterHarness,
  type GridAdapterProps,
  type GridConformanceRow,
} from '@warlockcode/warui-core';
import { WarGrid } from './war-grid.js';

type Exposed = { adapter: GridAdapter<GridConformanceRow> };
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function vueHarness(): GridAdapterHarness {
  return {
    name: 'vue',
    async mount(props) {
      const state = shallowRef<GridAdapterProps<GridConformanceRow>>(props);
      const grid = ref<Exposed>();
      const Host = defineComponent({
        setup: () => () => h(WarGrid, { ...state.value, ref: grid } as never),
      });
      const container = document.createElement('div');
      document.body.append(container);
      const app = createApp(Host);
      app.mount(container);
      await nextTick();
      const adapter = grid.value?.adapter;
      if (!adapter) throw new Error('WarGrid did not expose its adapter');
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

afterEach(() => document.body.replaceChildren());

describe('Vue WarGrid (GRID-A01-F27)', () => {
  it('passes the shared conformance suite', async () => {
    const report = await runGridAdapterConformance(vueHarness());
    expect(report.results.filter((result) => !result.passed)).toEqual([]);
  });

  it('keeps the core across keep-alive deactivation and disposes on unmount', async () => {
    const show = ref(true);
    const grid = ref<Exposed>();
    const Other = defineComponent({ render: () => h('p', 'Other view') });
    const Host = defineComponent({
      setup: () => () =>
        h(KeepAlive, null, [
          show.value
            ? h(WarGrid, { ...gridConformanceProps(), ref: grid } as never)
            : h(Other),
        ]),
    });
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(Host);
    app.mount(container);
    await nextTick();
    const adapter = grid.value?.adapter;
    if (!adapter) throw new Error('missing adapter');
    await adapter.settled();
    adapter.getApi().setSelection(['r3']);
    const id = adapter.getApi().getInstanceId();
    show.value = false;
    await nextTick();
    await flush();
    expect(container.textContent).toContain('Other view');
    expect(adapter.isDisposed()).toBe(false);
    show.value = true;
    await nextTick();
    await flush();
    expect(grid.value?.adapter).toBe(adapter);
    expect(adapter.getApi().getInstanceId()).toBe(id);
    expect(adapter.getView().selection).toEqual(['r3']);
    expect(container.querySelectorAll('[role=grid]')).toHaveLength(1);
    app.unmount();
    await flush();
    expect(adapter.isDisposed()).toBe(true);
  });

  it('emits view changes for surrounding Vue state', async () => {
    const seen: number[] = [];
    const Host = defineComponent({
      setup: () => () =>
        h(WarGrid, {
          ...gridConformanceProps(),
          pageSize: 3,
          onViewChange: (view: { rows: readonly unknown[] }) =>
            seen.push(view.rows.length),
        } as never),
    });
    const container = document.createElement('div');
    document.body.append(container);
    const app = createApp(Host);
    app.mount(container);
    await nextTick();
    await flush();
    expect(seen.at(-1)).toBe(3);
    app.unmount();
  });
});
