import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A06-F04',
  'Events model',
  'Input, change and part-change events carry the part and values.',
  {
    attributes: [['label', 'Name']],
    setup: ({ g, log }) => {
      g.inputs = [{ name: 'first' }, { name: 'last' }];
      for (const type of ['war-input', 'war-part-change'])
        g.addEventListener(type, (event) =>
          log(`${type} ${JSON.stringify((event as CustomEvent).detail)}`),
        );
    },
    code: "g.inputs = [{ name: 'first' }, { name: 'last' }];\nfor (const type of ['war-input', 'war-part-change']) g.addEventListener(type, (event) => log(`${type} ${JSON.stringify((event as CustomEvent).detail)}`));",
  },
);
