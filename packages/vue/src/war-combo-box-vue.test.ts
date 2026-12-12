import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test } from 'vitest';
import '@warlockcode/warui/components/combo-box/war-combo-box';
import { WarComboBox } from './generated/WarComboBox.js';

test('COMB-A13-F04 / COMB-A08-F20 v-model follows the element and the options array', async () => {
  const value = ref('Lisbon');
  const options = ref(['Lisbon', 'Oslo']);
  const Host = defineComponent({
    setup: () => () =>
      h(WarComboBox, {
        modelValue: value.value,
        options: options.value,
        'onUpdate:modelValue': (next: string) => (value.value = next),
      } as never),
  });
  const wrapper = mount(Host, { attachTo: document.body });
  try {
    const box = document.querySelector('war-combo-box') as HTMLElement & {
      value: string;
      options: string[];
      updateComplete: Promise<unknown>;
    };
    await nextTick();
    await box.updateComplete;
    expect(box.value).toBe('Lisbon');
    value.value = 'Oslo';
    await nextTick();
    expect(box.value).toBe('Oslo');
    box.value = 'Lisbon';
    box.dispatchEvent(
      new CustomEvent('war-change', {
        detail: { value: 'Lisbon', reason: 'select' },
        bubbles: true,
      }),
    );
    await nextTick();
    expect(value.value).toBe('Lisbon');
    options.value = [...options.value, 'Lima'];
    await nextTick();
    expect(box.options).toEqual(['Lisbon', 'Oslo', 'Lima']);
  } finally {
    wrapper.unmount();
  }
});
