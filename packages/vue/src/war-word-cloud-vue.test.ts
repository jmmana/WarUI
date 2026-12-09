import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test } from 'vitest';
import { WarWordCloud } from './generated/WarWordCloud.js';

class NativeCloud extends HTMLElement {
  data: unknown[] = [];
  collisionMode = 'box';
}
if (!customElements.get('war-word-cloud'))
  customElements.define('war-word-cloud', NativeCloud);

test('WORD-A08-F04 Vue wrapper: reactive props drive the element properties', async () => {
  const data = ref<object[]>([{ text: 'a', value: 1 }]);
  const Host = defineComponent({
    setup: () => () =>
      h(WarWordCloud, { data: data.value, collisionMode: 'hull' } as never),
  });
  const wrapper = mount(Host);
  const element = wrapper.get('war-word-cloud').element as NativeCloud;
  await nextTick();
  expect(element.data).toHaveLength(1);
  expect(element.collisionMode).toBe('hull');
  data.value = [...data.value, { text: 'b', value: 2 }];
  await nextTick();
  expect(element.data).toHaveLength(2);
  wrapper.unmount();
});
