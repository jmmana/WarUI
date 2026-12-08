import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F04',
  'Screen-reader announcements',
  'Changes are announced politely and bursts are grouped.',
  {
    attributes: [
      ['label', 'Tags'],
      ['pattern', 'tags'],
    ],
    setup: ({ g, log, button }) => {
      g.addEventListener('war-announce', (event) =>
        log(
          `spoken: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Add three at once', () =>
        ['red', 'green', 'blue'].forEach((tag) => g.addTag(tag)),
      );
    },
    code: "g.addEventListener('war-announce', (event) => log(`spoken: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Add three at once', () => ['red', 'green', 'blue'].forEach((tag) => g.addTag(tag)));",
  },
);
