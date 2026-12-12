import { selectDemo, later, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F18',
  'Stream-based loader',
  'The loader yields chunks; each one renders as it arrives.',
  {
    options: [],
    props: {
      loader: async function* () {
        for (const chunk of [cities.slice(0, 3), cities.slice(3)]) {
          yield await later(chunk, 900);
        }
      },
    },
  },
);
