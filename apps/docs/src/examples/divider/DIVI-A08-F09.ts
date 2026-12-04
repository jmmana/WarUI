import { dividerFrameworkExample } from '../../lib/divider-framework-example.js';

export default dividerFrameworkExample({
  featureId: 'DIVI-A08-F09',
  title: 'Data adapters',
  description:
    'Map flat, nested, and API records to the public item model without mutating the original source data.',
  apiName: 'WarDividerItem / adapter / toModel()',
  controls: [
    {
      name: 'adapter',
      label: 'Adapter',
      type: 'select',
      default: 'flat',
      options: [
        { value: 'flat', label: 'flat' },
        { value: 'nested', label: 'nested' },
        { value: 'api', label: 'api' },
      ],
    },
  ],
  content: 'Sections',
  configure(element, v) {
    type Item = { label: string; tone?: string };
    const records: Record<string, Item[]> = {
      flat: [{ label: 'Overview' }, { label: 'Activity' }],
      nested: [{ label: 'Account' }, { label: 'Billing' }],
      api: [{ label: 'Settings', tone: 'info' }],
    };
    (element as HTMLElement & { items?: readonly Item[] }).items =
      records[String(v.adapter)] ?? records.flat;
  },
  attributes(v) {
    return [];
  },
  run(element, v) {
    const itemCount =
      (element as HTMLElement & { items?: readonly unknown[] }).items?.length ??
      0;
    return `adapter: ${String(v['adapter'])}; mapped items: ${itemCount}`;
  },
});
