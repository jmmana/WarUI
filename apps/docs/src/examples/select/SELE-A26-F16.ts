import { selectAsyncSource } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F16',
  'Async data source plugin with cancellation',
  'A stale response never overwrites a newer query.',
  {
    attributes: [['label', 'Async data source plugin with cancellation']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void (async () => {
        let release: (v: string[]) => void = () => undefined;
        const s = selectAsyncSource<string>((q) =>
          q === 'slow'
            ? new Promise((r) => (release = r))
            : Promise.resolve([q]),
        );
        const slow = s.search('slow');
        const fast = await s.search('fast');
        release(['late']);
        return `fast=${fast.items}, slow stale=${(await slow).stale}`;
      })().then((text) => {
        const out = document.createElement('p');
        out.textContent = text;
        target.append(out);
      });
    },
  },
);
