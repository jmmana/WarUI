import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { afterEach, describe, expect, test, vi } from 'vitest';
import '@warlockcode/warui/components/masonry/war-masonry';
import type { WarMasonry as WarMasonryElement } from '@warlockcode/warui';
import { WarMasonry } from './generated/WarMasonry.js';
import {
  useMasonry,
  WarMasonryList,
  type UseMasonryResult,
} from './use-masonry.js';

afterEach(() => document.body.replaceChildren());

const keys = (el: Element) =>
  [...el.shadowRoot!.querySelectorAll('.item')].map((n) =>
    n.getAttribute('data-key'),
  );

describe('MSNRY-A08-F03 Vue <WarMasonry>, <WarMasonryList> and useMasonry', () => {
  test('a reactive items array drives the layout', async () => {
    const items = ref([{ id: 1, title: 'One' }]);
    const Host = defineComponent({
      setup: () => () => h(WarMasonry, { items: items.value }),
    });
    const wrapper = mount(Host, { attachTo: document.body });
    const el = wrapper.get('war-masonry').element as WarMasonryElement;
    await nextTick();
    await el.updateComplete;
    expect(keys(el)).toEqual(['1']);
    items.value = [...items.value, { id: 2, title: 'Two' }];
    await nextTick();
    await el.updateComplete;
    expect(keys(el)).toEqual(['1', '2']);
    wrapper.unmount();
  });

  test('the scoped item slot receives the item and its index', async () => {
    const items = ref([
      { id: 'a', title: 'Alpha' },
      { id: 'b', title: 'Beta' },
    ]);
    const Host = defineComponent({
      setup: () => () =>
        h(
          WarMasonryList,
          { items: items.value },
          {
            item: ({
              item,
              index,
            }: {
              item: { title?: string };
              index: number;
            }) => h('span', `${index}:${item.title}`),
          },
        ),
    });
    const wrapper = mount(Host, { attachTo: document.body });
    const el = wrapper.get('war-masonry').element as WarMasonryElement;
    await nextTick();
    expect([...el.children].map((c) => c.textContent)).toEqual([
      '0:Alpha',
      '1:Beta',
    ]);
    expect([...el.children].map((c) => c.getAttribute('data-key'))).toEqual([
      'a',
      'b',
    ]);
    items.value = [
      items.value[1]!,
      ...items.value.slice(0, 1),
      { id: 'c', title: 'Gamma' },
    ];
    await nextTick();
    expect([...el.children].map((c) => c.textContent)).toEqual([
      '0:Beta',
      '1:Alpha',
      '2:Gamma',
    ]);
    await el.updateComplete;
    wrapper.unmount();
  });

  test('useMasonry gives access to the layout methods', async () => {
    let masonry!: UseMasonryResult;
    const onLayout = vi.fn();
    const Host = defineComponent({
      setup() {
        masonry = useMasonry();
        return () =>
          h(WarMasonry, {
            ref: masonry.ref,
            items: [{ id: 1, title: 'One' }],
            onLayout,
          });
      },
    });
    expect(masonry).toBeUndefined();
    const wrapper = mount(Host, { attachTo: document.body });
    await nextTick();
    const el = masonry.element()!;
    expect(el.localName).toBe('war-masonry');
    await el.updateComplete;
    masonry.layout();
    expect(onLayout).toHaveBeenCalled();
    masonry.appendItems([{ id: 2, title: 'Two' }]);
    await el.updateComplete;
    masonry.layout();
    expect(masonry.getItemGeometry(2)?.key).toBe('2');
    expect(masonry.getColumnHeights().length).toBe(el.columnCount);
    wrapper.unmount();
    expect(masonry.element()).toBeNull();
    expect(() => masonry.layout()).not.toThrow();
    expect(masonry.reorder(0, 1)).toBe(false);
  });
});
