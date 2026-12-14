import { selectCreateController, selectDefinePlugin } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F18',
  'Plugin system: definePlugin, lifecycle and ordering',
  'Hooks run in plugin order.',
  {
    attributes: [
      ['label', 'Plugin system: definePlugin, lifecycle and ordering'],
    ],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const log: string[] = [];
        const p = (name: string, order: number) =>
          selectDefinePlugin<string>({
            name,
            order,
            init: () => log.push(`init ${name}`),
            open: () => log.push(`open ${name}`),
          });
        const c = selectCreateController({
          items: ['a'],
          plugins: [p('b', 2), p('a', 1)],
        });
        c.open();
        return log.join(', ');
      })(),
  },
);
