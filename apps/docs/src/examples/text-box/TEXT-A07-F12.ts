import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A07-F12',
  'Submit on Ctrl/Cmd+Enter',
  'Enter adds a line; Ctrl or Cmd plus Enter submits.',
  {
    attributes: [['multiline', true]],
    setup: (element) => {
      const demo = demoTools(element);
      demo.on('war-submit');
    },
  },
);
