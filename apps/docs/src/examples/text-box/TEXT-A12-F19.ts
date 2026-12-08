import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F19',
  'Many-Instance Scalability',
  'Mounts 500 fields and reports the time.',
  {
    setup: (element) => {
      const demo = demoTools(element);
      demo.button('Mount 500 fields', () => {
        const box = demo.doc.createElement('div');
        box.style.cssText = 'max-block-size:10rem;overflow:auto';
        const start = performance.now();
        for (let i = 0; i < 500; i++) {
          const f = demo.doc.createElement('war-text-box');
          f.label = 'Row ' + i;
          box.append(f);
        }
        demo.field.after(box);
        const ms = Math.round(performance.now() - start);
        demo.show('500 fields appended in ' + ms + 'ms');
      });
    },
  },
);
