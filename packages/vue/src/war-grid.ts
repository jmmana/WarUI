import {
  defineComponent,
  h,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  ref,
  toRaw,
  watch,
  type PropType,
} from 'vue';
import {
  createGridAdapter,
  type ColumnDef,
  type GridAdapterProps,
  type GridAdapterView,
  type GridSort,
} from '@warlockcode/warui-core';

type Row = Record<string, unknown>;

/**
 * Thin Vue binding (GRID-A01-F27). Props go to the shared adapter, which diffs
 * them into minimal core updates; this component holds no grid logic. Inside
 * `<KeepAlive>` deactivation keeps the core and pauses notifications.
 */
export const WarGrid = defineComponent({
  name: 'WarGrid',
  props: {
    rows: { type: Array as PropType<readonly Row[]>, required: true },
    columns: {
      type: Array as PropType<readonly ColumnDef<Row>[]>,
      required: true,
    },
    getRowId: Function as PropType<
      (row: Row, index: number) => string | number
    >,
    sort: Array as PropType<readonly GridSort[]>,
    pageSize: Number,
    pageIndex: Number,
    selectionMode: String as PropType<'none' | 'single' | 'multi'>,
    selection: Array as PropType<readonly string[]>,
    label: String,
  },
  emits: { viewChange: (view: GridAdapterView) => view !== undefined },
  setup(props, { emit, expose }) {
    const host = ref<HTMLElement>();
    const current = (): GridAdapterProps<Row> => {
      const next: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(props))
        if (value !== undefined) next[key] = toRaw(value);
      return next as unknown as GridAdapterProps<Row>;
    };
    const adapter = createGridAdapter(current());
    watch(current, (next) => void adapter.update(next));
    const stop = adapter.subscribe((view) => emit('viewChange', view));
    onMounted(() => {
      if (host.value) void adapter.attach(host.value);
    });
    onActivated(() => adapter.setActive(true));
    onDeactivated(() => adapter.setActive(false));
    onBeforeUnmount(() => {
      stop();
      adapter.detach();
    });
    expose({ adapter, getApi: () => adapter.getApi() });
    return () => h('div', { ref: host });
  },
});
