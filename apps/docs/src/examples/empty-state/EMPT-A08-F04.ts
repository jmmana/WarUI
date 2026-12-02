import { check } from '../../lib/element-example.js';
import {
  cleanupOnRemoval,
  entry,
  frameworkExample,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F04',
    title: 'Vue props, events and slots',
    description:
      'Use a composition ref as the store and render custom supporting content in a named slot.',
    expectedBehavior:
      'Clicking Create item updates the Vue store once. The title follows the store when binding is enabled.',
    controls: [check('binding', 'Bind title to the store', true)],
    async render(target, { binding }) {
      await import('@warlockcode/warui/components/empty-state/war-empty-state');
      const [{ WarEmptyState }, { createApp, h, ref }] = await Promise.all([
        import('@warlockcode/warui-vue'),
        import('vue'),
      ]);
      if (!target.isConnected) return;
      const app = createApp({
        setup() {
          const title = ref('Ready to create');
          const events = ref(0);
          return () =>
            h('div', [
              h(
                WarEmptyState,
                {
                  type: 'first-use',
                  title: binding ? title.value : undefined,
                  onAction: ({ detail }) => {
                    title.value = detail.action;
                    events.value++;
                  },
                },
                { body: () => h('p', 'Rendered in the Vue body slot.') },
              ),
              h(
                'output',
                { 'aria-label': 'Vue store' },
                `${title.value} (${events.value} events)`,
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
import { WarEmptyState } from '@warlockcode/warui-vue';
const title = ref('Ready to create');
</script>
<template>
  <WarEmptyState type="first-use" :title="title" @action="title = $event.detail.action">
    <template #body>Custom supporting text</template>
  </WarEmptyState>
  <output>{{ title }}</output>
</template>`,
  },
);
