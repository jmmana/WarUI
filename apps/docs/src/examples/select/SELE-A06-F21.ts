import { WarSelectRequestCache } from '@warlockcode/warui';
import { selectDemo, later, cities } from '../../lib/select-demo-kit.js';

const requestCache = new WarSelectRequestCache();
let calls = 0;

export default selectDemo(
  'SELE-A06-F21',
  'Shared cache and in-flight dedup',
  'Every instance shares one cache; the loader runs once.',
  {
    options: [],
    props: {
      requestCache,
      loader: () => {
        calls += 1;
        return later(cities, 600);
      },
    },
    state: () => `loader calls: ${calls}`,
  },
);
