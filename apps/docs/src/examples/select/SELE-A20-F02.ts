import { selectDemo } from '../../lib/select-demo-kit.js';

const adapters = ['USB-C', 'HDMI', 'VGA']
  .map((sku) => ({ value: sku, label: 'Adapter', description: sku }))
  .concat({ value: 'cable', label: 'Cable', description: 'USB' });

export default selectDemo(
  'SELE-A20-F02',
  'Stable sort and source order',
  'Options named Adapter keep their source order, even after a shuffle.',
  {
    options: adapters,
    props: { sort: 'asc' },
    actions: {
      shuffle: (el) => (el.options = [...(el.options as unknown[])].reverse()),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
