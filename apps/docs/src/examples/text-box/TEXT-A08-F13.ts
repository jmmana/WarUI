import { demoTools } from '../../lib/text-box-tools.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A08-F13',
  'Async Datalist Provider',
  'Suggestions arrive from an async source; stale requests are aborted.',
  {
    attributes: [['label', 'Fruit']],
    setup: (element) => {
      const demo = demoTools(element);
      demo.field.suggestionProvider = (query) =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve(
                ['apple', 'apricot', 'banana', 'blueberry', 'cherry'].filter(
                  (f) => f.startsWith(query.toLowerCase()),
                ),
              ),
            200,
          ),
        );
      demo.field.addEventListener('war-input', () =>
        setTimeout(() => demo.show(demo.field.suggestions), 250),
      );
    },
  },
);
