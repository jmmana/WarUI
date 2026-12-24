<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { WarDataView } from '@warlockcode/warui-vue';
import type { WarDataView as DataViewElement } from '@warlockcode/warui';

function getSeededRows(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Product ${index + 1}`,
    category: ['Tools', 'Paper', 'Cables'][index % 3],
    price: ((index * 37) % 90) + 10,
    stock: (index * 13) % 50,
  }));
}

const view = ref<InstanceType<typeof WarDataView> | null>(null);
onMounted(() => {
  const list = view.value!.$el as DataViewElement;
  list.keyField = 'id';
  list.layout = 'table';
  list.rowColumns = [{"field":"id","header":"Id"},{"field":"name","header":"Name"},{"field":"category","header":"Category"},{"field":"price","header":"Price"},{"field":"stock","header":"Stock"}];
  list.showRowHeader = false;
  list.selectionMode = 'multiple';
  list.setDensity('compact');
  list.data = getSeededRows(10);
});
</script>

<template><WarDataView ref="view" /></template>
