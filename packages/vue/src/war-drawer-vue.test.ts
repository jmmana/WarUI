import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test } from 'vitest';
import '@warlockcode/warui/components/drawer/war-drawer';
import { WarDrawer } from './generated/WarDrawer.js';

test('DRAW-A13-F03 / DRAW-A02-F03 v-model:open follows the drawer in both directions', async () => {
  const open = ref(false);
  const Host = defineComponent({
    setup: () => () =>
      h(
        WarDrawer,
        {
          open: open.value,
          controlled: true,
          heading: 'Settings',
          'onUpdate:open': (next: boolean) => (open.value = next),
        },
        () => h('p', 'Body'),
      ),
  });
  const wrapper = mount(Host, { attachTo: document.body });
  try {
    const drawer = document.querySelector('war-drawer')!;
    await nextTick();
    expect(drawer.open).toBe(false);

    open.value = true;
    await nextTick();
    await drawer.updateComplete;
    expect(drawer.open).toBe(true);

    await drawer.hide('button');
    expect(open.value).toBe(false);
    await nextTick();
    expect(drawer.open).toBe(false);
  } finally {
    wrapper.unmount();
  }
});
