import { selectIsland } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A25-F20',
  'Lazy and partial hydration (islands)',
  'Early interactions queue and replay after hydration.',
  {
    attributes: [['label', 'Lazy and partial hydration (islands)']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const got: string[] = [];
        const i = selectIsland(() => (e) => got.push(e));
        i.dispatch('click');
        i.hydrate();
        return `replayed: ${got.join()}`;
      })(),
  },
);
