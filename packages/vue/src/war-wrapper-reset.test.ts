import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test } from 'vitest';
import '@warlockcode/warui/components/drawer/war-drawer';
import { WarDrawer } from './generated/WarDrawer.js';

test('cleared props get their default back and nested open events are ignored', async () => {
  const heading = ref<string>();
  const seen: Event[] = [];
  const Host = defineComponent({
    setup: () => () =>
      h(
        WarDrawer,
        {
          heading: heading.value,
          onOpenChange: (event: Event) => seen.push(event),
        },
        () => [h('div', { class: 'inner' })],
      ),
  });
  const wrapper = mount(Host, { attachTo: document.body });
  try {
    const drawer = document.querySelector('war-drawer')!;
    await nextTick();
    const initial = drawer.heading;

    heading.value = 'Settings';
    await nextTick();
    expect(drawer.heading).toBe('Settings');
    heading.value = undefined;
    await nextTick();
    expect(drawer.heading).toBe(initial);

    const fire = (from: Element) =>
      from.dispatchEvent(
        new CustomEvent('war-open-change', {
          bubbles: true,
          composed: true,
          detail: { open: false },
        }),
      );
    fire(drawer.querySelector('.inner')!);
    expect(seen).toHaveLength(0);
    fire(drawer);
    expect(seen).toHaveLength(1);
  } finally {
    wrapper.unmount();
  }
});
