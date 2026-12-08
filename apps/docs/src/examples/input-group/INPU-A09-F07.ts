import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F07',
  'Plural-aware messages',
  'The tag count message takes the plural form.',
  {
    attributes: [
      ['label', 'Tags'],
      ['pattern', 'tags'],
    ],
    setup: ({ g, log, button }) => {
      g.addEventListener('war-announce', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
      let n = 0;
      button('Add a tag', () => g.addTag(`tag-${++n}`));
    },
    code: "g.addEventListener('war-announce', (event) => log((event as CustomEvent<{ message: string }>).detail.message));\nlet n = 0;\nbutton('Add a tag', () => g.addTag(`tag-${++n}`));",
  },
);
