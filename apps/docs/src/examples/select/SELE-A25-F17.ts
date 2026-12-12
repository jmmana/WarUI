import { selectCreateCore } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F17',
  'Typed events, slots and render props',
  'Event payloads typed with TOption and TValue.',
  {
    attributes: [['label', 'Typed events, slots and render props']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        interface Tag {
          id: string;
        }
        const events: { value: string | undefined }[] = [];
        const c = selectCreateCore<Tag, string>({
          options: [{ id: 't1' }],
          getValue: (t) => t.id,
          onChange: (value) => events.push({ value }),
        });
        c.select(0);
        return JSON.stringify(events);
      })(),
  },
);
