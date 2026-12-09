import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F10',
  'Empty group behaviour',
  'A group with nothing left is removed, keeps its header or says it is empty.',
  {
    options: food,
    props: {
      isOptionHidden: (o: string) => ['Carrot', 'Leek', 'Potato'].includes(o),
    },
    actions: {
      remove: (el) => (el.emptyGroupBehavior = 'remove'),
      placeholder: (el) => (el.emptyGroupBehavior = 'placeholder'),
      'keep header': (el) => (el.emptyGroupBehavior = 'keep-header'),
    },
  },
);
