import { check } from '../../lib/element-example.js';
import {
  cleanupOnRemoval,
  entry,
  frameworkExample,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample(
  {
    featureId: 'COLL-A08-F04',
    title: 'Vue props, events and slots',
    description:
      'Use a composition ref as the store and render custom content in the default slot.',
    expectedBehavior:
      'Toggling updates the store once per change. The panel follows the store when binding is enabled.',
    controls: [check('binding', 'Bind open to the store', true)],
    async render(target, { binding }) {
      await import('@warlockcode/warui/components/collapse/war-collapse');
      const [{ WarCollapse }, { createApp, h, ref }] = await Promise.all([
        import('@warlockcode/warui-vue'),
        import('vue'),
      ]);
      if (!target.isConnected) return;
      const app = createApp({
        setup() {
          const open = ref(false);
          const events = ref(0);
          return () =>
            h('div', [
              h(
                WarCollapse,
                {
                  label: 'Details',
                  open: binding ? open.value : undefined,
                  onToggle: ({ detail }) => {
                    open.value = detail.open;
                    events.value++;
                  },
                },
                { default: () => h('p', 'Rendered in the Vue default slot.') },
              ),
              h(
                'output',
                { 'aria-label': 'Vue store' },
                `${open.value ? 'open' : 'closed'} (${events.value} events)`,
              ),
            ]);
        },
      });
      app.mount(target);
      cleanupOnRemoval(target, () => app.unmount());
    },
  },
  {
    vue: `<script setup>
import '${entry}';
import { ref } from 'vue';
import { WarCollapse } from '@warlockcode/warui-vue';
const open = ref(false);
</script>
<template>
  <WarCollapse label="Details" :open="open" @toggle="open = $event.detail.open">
    Custom content
  </WarCollapse>
</template>`,
  },
);
