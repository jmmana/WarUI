import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import { expect, test } from 'vitest';
import '@warlockcode/warui/components/alert-dialog/war-alert-dialog';
import '@warlockcode/warui/components/tabs/war-tabs';
import { WarAlertDialog } from './generated/WarAlertDialog.js';
import { WarTabs } from './generated/WarTabs.js';

test('keeps v-model on tabs and v-model:open on the alert dialog', async () => {
  const tab = ref('one');
  const open = ref(false);
  let keepOpen = true;
  const Host = defineComponent({
    setup: () => () => [
      h(
        WarTabs,
        {
          modelValue: tab.value,
          'onUpdate:modelValue': (next: string) => (tab.value = next),
        },
        () => [
          h('div', { slot: 'one', 'data-label': 'One' }),
          h('div', { slot: 'two', 'data-label': 'Two' }),
        ],
      ),
      h(WarAlertDialog, {
        open: open.value,
        onOpenChange: (event: Event) => {
          if (keepOpen) event.preventDefault();
        },
        'onUpdate:open': (next: boolean) => (open.value = next),
      }),
    ],
  });
  const wrapper = mount(Host, { attachTo: document.body });
  try {
    const tabs = document.querySelector('war-tabs')!;
    const dialog = document.querySelector('war-alert-dialog')!;
    await nextTick();
    expect(tabs.value).toBe('one');

    tabs.select('two');
    expect(tab.value).toBe('two');

    open.value = true;
    await nextTick();
    expect(dialog.open).toBe(true);
    await dialog.updateComplete;

    dialog.shadowRoot!.querySelector<HTMLElement>('[part=cancel]')!.click();
    expect(open.value).toBe(true);

    keepOpen = false;
    await dialog.confirm();
    expect(open.value).toBe(false);
  } finally {
    wrapper.unmount();
  }
});
