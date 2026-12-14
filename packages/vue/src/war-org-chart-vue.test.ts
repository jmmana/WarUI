import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test } from 'vitest';
import { WarOrgChart } from './generated/WarOrgChart.js';

class NativeChart extends HTMLElement {
  data: unknown[] = [];
  treeKeys = false;
}
if (!customElements.get('war-org-chart'))
  customElements.define('war-org-chart', NativeChart);

test('ORGC-A10-F04 Vue wrapper: reactive props drive the element properties', async () => {
  const data = ref<object[]>([{ id: 'a', name: 'A' }]);
  const Host = defineComponent({
    setup: () => () =>
      h(WarOrgChart, { data: data.value, treeKeys: true } as never),
  });
  const wrapper = mount(Host);
  const element = wrapper.get('war-org-chart').element as NativeChart;
  await nextTick();
  expect(element.data).toHaveLength(1);
  expect(element.treeKeys).toBe(true);
  data.value = [...data.value, { id: 'b', name: 'B', parent: 'a' }];
  await nextTick();
  expect(element.data).toHaveLength(2);
  wrapper.unmount();
});
