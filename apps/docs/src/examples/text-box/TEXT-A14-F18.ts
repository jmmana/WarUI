import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A14-F18',
  'Event Log Inspector',
  'Logs every event in order.',
  {
    attributes: [['clearable', true]],
    setup: (element) => {
      const demo = demoTools(element);
      const log: string[] = [];
      for (const name of [
        'war-input',
        'war-value-change',
        'war-change',
        'war-clear',
        'war-validation-change',
      ])
        demo.field.addEventListener(name, (e) => {
          log.unshift(name + ' ' + JSON.stringify((e as CustomEvent).detail));
          demo.show(log.slice(0, 6).join(' | '));
        });
    },
  },
);
