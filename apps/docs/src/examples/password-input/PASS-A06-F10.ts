import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F10',
  'Custom templates and slots',
  'prefix, suffix, help and toggle slots.',
  {
    attributes: [['revealable', true]],
    setup: ({ field }) => {
      for (const [slot, text] of [
        ['prefix', 'Key'],
        ['suffix', 'Required'],
        ['help', 'Use a long phrase.'],
        ['toggle', 'Peek'],
      ] as const) {
        const node = field.ownerDocument.createElement('span');
        node.slot = slot;
        node.textContent = text;
        field.append(node);
      }
    },
  },
);
