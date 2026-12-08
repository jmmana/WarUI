import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F04',
  title:
    'Vue 3 Composition API component (<WarBottomSheet>) with v-model:open & slots',
  expected:
    'The Vue wrapper binds v-model:open to the element and keeps named slots.',
  files: {
    vue: [
      {
        name: 'Sheet.vue',
        code: `<script setup lang="ts">\nimport { ref } from 'vue';\nimport { WarBottomSheet } from '@warlockcode/warui-vue';\nconst open = ref(false);\n</script>\n\n<template>\n  <button @click="open = true">Open</button>\n  <WarBottomSheet v-model:open="open" heading="Filters">\n    <template #default>Body</template>\n  </WarBottomSheet>\n</template>\n`,
      },
    ],
  },
});
