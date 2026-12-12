import { frameworkExample } from '../../lib/combo-framework.js';
import { livePanel } from '../../lib/combo-panels.js';

export default frameworkExample(
  'COMB-A13-F04',
  'Vue 3 Adapter with v-model and Scoped Slots',
  'v-model carries the value; inputValue and open have their own models and the option rendering is a scoped slot.',
  {
    composition: `<script setup lang="ts">
const country = ref('Japan');
const open = ref(false);
</script>
<WarComboBox v-model="country" v-model:open="open" :options="countries">
  <template #empty>Nothing here</template>
</WarComboBox>`,
    options: `export default {
  data: () => ({ country: 'Japan', countries: [] }),
  template: '<WarComboBox v-model="country" :options="countries" />',
};`,
  },
  {
    setup: (box) => {
      box.addEventListener(
        'war-change',
        () => (box.title = String(box.selectedValue)),
      );
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change'], (b) => ({
        modelValue: b.selectedValue,
      })),
    actions: [
      [
        'Push a new option',
        (box) => {
          box.options = [...box.options, `Extra ${box.options.length}`];
        },
      ],
    ],
  },
);
