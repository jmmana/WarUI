import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A25-F02',
  title: 'React adapter: controlled and uncontrolled',
  description:
    'Pass value with onValueChange to control it, or defaultValue to let it manage itself.',
  expectedBehavior:
    'Pass value with onValueChange to control it, or defaultValue to let it manage itself.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'value / min / max',
      type: 'string',
      description: 'ISO calendar dates.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['value-type', 'iso'],
    ['iso-format', 'date'],
    ...([] as [string, string][]),
  ],
  script: `const [value, setValue] = useState<string | null>(null);
<WarDateTimePicker value={value} onValueChange={(e) => setValue(e.detail.value as string | null)} />`,
  props: () => ({
    mode: 'date',
    valueType: 'iso',
    isoFormat: 'date',
    defaultValue: '2024-03-15',
    ...{},
  }),
});
