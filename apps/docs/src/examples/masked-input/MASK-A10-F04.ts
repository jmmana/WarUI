import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F04',
  'Vue integration',
  'The Vue component supports v-model and emits the element events.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['name', 'code'],
      ],
    ],
    readout: state,
    sources: {
      vue: `<script setup lang="ts">
import { WarMaskedInput } from '@warlockcode/warui-vue';
const code = ref('');
</script>
<WarMaskedInput label="Code" mask="999-999" v-model="code" />`,
    },
    check: { type: '12', expect: 'value=12' },
  },
);
