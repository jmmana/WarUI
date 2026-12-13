import { selectCreateCore, selectAdapterConformance } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F23',
  'Adapter authoring kit',
  'A conformance suite any adapter can run.',
  {
    attributes: [['label', 'Adapter authoring kit']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() =>
        JSON.stringify(
          selectAdapterConformance(() => {
            const c = selectCreateCore({
              options: ['a', 'b'],
              getValue: (o) => o,
            });
            return {
              select: (i) => c.select(i),
              value: () => c.getSnapshot().value,
              open: () => c.getSnapshot().open,
              toggle: () => c.setOpen(!c.getSnapshot().open),
            };
          }),
        ))(),
  },
);
