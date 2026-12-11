import type { WarMasonry, WarMasonryItemData } from '@warlockcode/warui';
import {
  defineComponent,
  h,
  shallowRef,
  type ComponentPublicInstance,
  type PropType,
  type Ref,
  type SlotsType,
} from 'vue';
import { WarMasonry as WarMasonryComponent } from './generated/WarMasonry.js';

export interface UseMasonryResult {
  /** Use as `<WarMasonry :ref="masonry.ref">`; takes the component or the element. */
  readonly ref: Ref<ComponentPublicInstance | HTMLElement | null>;
  /** The element, or `null` while the component is not mounted. */
  element(): WarMasonry | null;
  layout(): void;
  invalidate(): void;
  appendItems(items: WarMasonryItemData[]): void;
  prependItems(items: WarMasonryItemData[]): void;
  removeItem(key: string | number): void;
  updateItem(key: string | number, patch: Partial<WarMasonryItemData>): void;
  reorder(from: number, to: number): boolean;
  getItemGeometry: WarMasonry['getItemGeometry'];
  getColumnHeights(): number[];
}

/** Access to the masonry's layout methods from the Composition API. */
export function useMasonry(): UseMasonryResult {
  const ref = shallowRef<ComponentPublicInstance | HTMLElement | null>(null);
  const element = (): WarMasonry | null => {
    const value = ref.value;
    if (!value) return null;
    const node: unknown = value instanceof HTMLElement ? value : value.$el;
    return node instanceof HTMLElement ? (node as WarMasonry) : null;
  };
  return {
    ref,
    element,
    layout: () => element()?.layout(),
    invalidate: () => element()?.invalidate(),
    appendItems: (items) => element()?.appendItems(items),
    prependItems: (items) => element()?.prependItems(items),
    removeItem: (key) => element()?.removeItem(key),
    updateItem: (key, patch) => element()?.updateItem(key, patch),
    reorder: (from, to) => element()?.reorder(from, to) ?? false,
    getItemGeometry: (key) => element()?.getItemGeometry(key),
    getColumnHeights: () => element()?.getColumnHeights() ?? [],
  };
}

/**
 * `<WarMasonryList :items="items">` with a scoped `#item="{ item, index }"`
 * slot: one light-DOM child per item, keyed by `itemKey`, so Vue patches the
 * list in place and the masonry packs whatever the slot renders.
 */
export const WarMasonryList = defineComponent({
  name: 'WarMasonryList',
  inheritAttrs: false,
  props: {
    items: { type: Array as PropType<WarMasonryItemData[]>, default: () => [] },
    itemKey: { type: String, default: 'id' },
  },
  slots: Object as SlotsType<{
    item: { item: WarMasonryItemData; index: number };
  }>,
  setup(props, { attrs, slots }) {
    return () =>
      h(WarMasonryComponent, attrs, () =>
        props.items.map((item, index) => {
          const key = String(item[props.itemKey]);
          return h(
            'div',
            { key, 'data-key': key },
            slots.item?.({ item, index }),
          );
        }),
      );
  },
});
