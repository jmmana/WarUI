import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F01',
  'Plain JavaScript usage',
  'Plain DOM code creates the element and listens to it.',
  {
    attributes: [['label', 'From markup']],
    setup: ({ stage, doc, log }) => {
      const made = doc.createElement('war-list-box');
      made.setAttribute('label', 'Created with createElement');
      made.items = ['One', 'Two'];
      made.addEventListener('war-change', (event) =>
        log((event as CustomEvent<{ value: string[] }>).detail.value),
      );
      stage.append(made);
    },
    code: "const made = doc.createElement('war-list-box');\nmade.setAttribute('label', 'Created with createElement');\nmade.items = ['One', 'Two'];\nmade.addEventListener('war-change', (event) => log((event as CustomEvent<{ value: string[] }>).detail.value));\nstage.append(made);",
  },
);
