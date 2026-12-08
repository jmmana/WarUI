import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F01',
  'Plain JavaScript usage',
  'Plain DOM code creates the element and listens to it.',
  {
    setup: ({ s, stage, doc, log, button }) => {
      const made = doc.createElement('war-lightbox');
      made.mode = 'dock';
      made.items = s.items;
      made.addEventListener('war-change', (event) =>
        log((event as CustomEvent<{ index: number }>).detail.index),
      );
      stage.append(made);
      button('Open the created one', () => made.open(1));
    },
    code: "const made = doc.createElement('war-lightbox');\nmade.mode = 'dock';\nmade.items = s.items;\nmade.addEventListener('war-change', (event) => log((event as CustomEvent<{ index: number }>).detail.index));\nstage.append(made);\nbutton('Open the created one', () => made.open(1));",
  },
);
