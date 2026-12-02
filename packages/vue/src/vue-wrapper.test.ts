import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test } from 'vitest';
import '@warlockcode/warui/components/empty-state/war-empty-state';
import { WarEmptyState } from './generated/WarEmptyState.js';
import { WarFixture } from './generated/WarFixture.js';

class NativeFixture extends HTMLElement {
  value = '';
  label = '';
}

if (!customElements.get('war-fixture'))
  customElements.define('war-fixture', NativeFixture);

test('round-trips v-model and projects named and default content', async () => {
  const value = ref('initial');
  const TestHost = defineComponent({
    setup: () => () =>
      h(
        WarFixture,
        {
          modelValue: value.value,
          'onUpdate:modelValue': (next: string) => {
            value.value = next;
          },
        },
        {
          default: () => h('b', 'Default content'),
          extra: () => h('em', 'Extra content'),
        },
      ),
  });
  const wrapper = mount(TestHost);
  try {
    const element = wrapper.get('war-fixture').element as NativeFixture;
    await nextTick();
    expect(element.value).toBe('initial');
    expect(wrapper.get('war-fixture > b').text()).toBe('Default content');
    expect(wrapper.get('[slot=extra] > em').text()).toBe('Extra content');

    value.value = 'from Vue';
    await nextTick();
    expect(element.value).toBe('from Vue');

    element.value = 'from element';
    element.dispatchEvent(
      new CustomEvent('war-change', { detail: { value: element.value } }),
    );
    expect(value.value).toBe('from element');
  } finally {
    wrapper.unmount();
  }
});

test('binds empty-state props and slots and emits each action once', async () => {
  const title = ref('Initial title');
  let actions = 0;
  const Host = defineComponent({
    setup: () => () =>
      h(
        WarEmptyState,
        {
          title: title.value,
          type: 'first-use',
          onAction: ({ detail }) => {
            title.value = detail.action;
            actions++;
          },
        },
        { body: () => h('p', 'Projected supporting text') },
      ),
  });
  const wrapper = mount(Host);
  try {
    const view = wrapper.get('war-empty-state').element;
    await nextTick();
    expect(view.title).toBe('Initial title');
    expect(wrapper.get('[slot=body]').text()).toBe('Projected supporting text');
    view.dispatchEvent(
      new CustomEvent('war-action', {
        detail: { action: 'create', source: 'user' },
      }),
    );
    await nextTick();
    expect(view.title).toBe('create');
    expect(actions).toBe(1);
  } finally {
    wrapper.unmount();
  }
});
