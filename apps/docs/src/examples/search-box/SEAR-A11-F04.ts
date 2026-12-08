import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A11-F04',
  'Memory and cleanup',
  'Mounting and removing many boxes leaves no document listeners.',
  {
    attributes: [['label', 'Search']],
    actions: [
      [
        'Mount and destroy 200',
        (box) => {
          const doc = box.ownerDocument;
          const add = doc.addEventListener.bind(doc);
          const remove = doc.removeEventListener.bind(doc);
          let open = 0;
          doc.addEventListener = ((...args: Parameters<typeof add>) => {
            open += 1;
            add(...args);
          }) as typeof doc.addEventListener;
          doc.removeEventListener = ((...args: Parameters<typeof remove>) => {
            open -= 1;
            remove(...args);
          }) as typeof doc.removeEventListener;
          try {
            for (let i = 0; i < 200; i += 1) {
              const extra = doc.createElement('war-search-box');
              box.parentElement!.append(extra);
              extra.destroy();
            }
          } finally {
            doc.addEventListener = add;
            doc.removeEventListener = remove;
          }
          box.dataset.left = String(open);
        },
      ],
    ],
    readout: (box) =>
      `listeners left after the loop: ${box.dataset.left ?? '-'}`,
  },
);
