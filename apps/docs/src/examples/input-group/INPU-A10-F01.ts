import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F01',
  'Plain JavaScript usage',
  'Plain DOM code creates the element and listens to it.',
  {
    attributes: [['label', 'Plain JavaScript']],
    setup: ({ stage, doc, log }) => {
      const made = doc.createElement('war-input-group');
      made.setAttribute('label', 'Created with createElement');
      made.addEventListener('war-change', (event) =>
        log((event as CustomEvent).detail),
      );
      stage.append(made);
    },
    code: "const made = doc.createElement('war-input-group');\nmade.setAttribute('label', 'Created with createElement');\nmade.addEventListener('war-change', (event) => log((event as CustomEvent).detail));\nstage.append(made);",
  },
);
