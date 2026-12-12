import { frameworkExample } from '../../lib/combo-framework.js';
import { livePanel } from '../../lib/combo-panels.js';
import { check } from '../../lib/element-example.js';

export default frameworkExample(
  'COMB-A12-F13',
  'TypeScript Generics for Item and Value Types',
  'WarComboBoxProps<TItem, TValue, TMultiple> narrows the value to TValue | null for single and TValue[] for multiple. Toggle multiple to see the inferred type.',
  {
    react: `const props: WarComboBoxProps<User, number, false> = {
  options: users,
  valueSelector: (u) => u.id,
  onChange: (id) => id satisfies number | null,
};`,
    vue: `defineProps<WarComboBoxProps<User, number, true>>();
// modelValue: number[]`,
    angular: `readonly value = model<InferValue<number, false>>(null);`,
  },
  {
    controls: [check('multiple', 'multiple', false)],
    setup: (box, values) => {
      box.multiple = values.multiple === true;
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change'], (b) => ({
        inferred: b.multiple ? 'number[]' : 'number | null',
        value: b.multiple ? b.selectedValues : b.selectedValue,
      })),
  },
);
