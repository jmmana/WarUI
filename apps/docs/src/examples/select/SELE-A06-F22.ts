import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F22',
  'Cascading selects',
  'Changing the country swaps the city loader.',
  {
    options: [],
    props: { loader: () => later(['Bogotá', 'Medellín'], 400) },
    actions: {
      Colombia: (e) => {
        e.value = null;
        e.loader = () => later(['Bogotá', 'Medellín'], 400);
      },
      Peru: (e) => {
        e.value = null;
        e.loader = () => later(['Lima', 'Cusco'], 400);
      },
    },
  },
);
