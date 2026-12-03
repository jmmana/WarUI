import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F09',
  title: 'valueType auto-detection and explicit override',
  description:
    'In auto mode the type is inferred from the first non-empty value and then stays fixed; an explicit type skips inference.',
  expectedBehavior:
    'With auto, the first value decides the type (Date, ISO string or epoch number); a type-resolved event fires once and later values keep that type. A user selection before any value emits a Date. An explicit valueType never infers.',
  controls: [
    select('valueType', 'valueType', 'auto', ['auto', 'date', 'iso', 'epoch']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'valueType',
      type: "'auto' | 'date' | 'iso' | 'epoch' | …",
      description: 'Value type, or auto.',
    },
    {
      kind: 'Property',
      name: 'resolvedValueType',
      type: 'ValueType | undefined',
      description: 'Read-only resolved type.',
    },
    {
      kind: 'Event',
      name: 'war-value-type-resolved',
      type: 'CustomEvent<{ type }>',
      description: 'Auto detection resolved.',
    },
  ],
  attributes: [['value-type', 'auto']],
  props: (v) => ({ valueType: v.valueType }),
  describe: (h) => `resolvedValueType = ${String(h.el.resolvedValueType)}`,
  setup(h) {
    h.button(
      'Set an ISO string',
      () => void h.el.setValue('2024-03-15T10:30:00.000Z'),
    );
    h.button(
      'Set an epoch number',
      () => void h.el.setValue(1_700_000_000_000),
    );
    h.button(
      'Set a Date',
      () => void h.el.setValue(new Date('2024-03-15T10:30:00Z')),
    );
  },
});
