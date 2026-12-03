import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F10',
  title: 'Decoupled input and output types (emitAs)',
  description:
    'Accept one value type and emit another, for example ISO strings in and epoch numbers out.',
  expectedBehavior:
    'The value is accepted as an ISO string and emitted in the emitAs type. Feeding an emitted value back in as the value property (with the matching type) lands on the same instant. emitAs="adapter" without an adapter raises a development error.',
  controls: [
    select('emitAs', 'emitAs', 'epoch', [
      'mirror',
      'date',
      'iso',
      'epoch',
      'plain-date',
      'adapter',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'emitAs',
      type: "'mirror' | ValueType",
      description: 'Type of emitted values. mirror emits the input type.',
    },
  ],
  attributes: [
    ['value-type', 'iso'],
    ['emit-as', 'epoch'],
  ],
  props: (v) => ({
    valueType: 'iso',
    emitAs: v.emitAs,
    defaultValue: '2024-03-15T10:30:00.000Z',
  }),
  setup(h) {
    h.button(
      'Set 2024-03-16T08:00:00Z',
      () => void h.el.setValue('2024-03-16T08:00:00.000Z'),
    );
    h.note(
      'Round trip',
      'the epoch logged in value-change equals Date.parse of the ISO string you set',
    );
  },
});
