import {
  makeMarkdown,
  markdownExample,
  markdownSample,
  markdownSource,
  status,
} from '../../lib/chat-example.js';

void [markdownSample, status];

export default markdownExample(
  {
    featureId: 'CHAT-A04-F04',
    title: 'Code blocks with language label and copy',
    description:
      'Fenced code gets a header with its language and a copy button that copies the exact code, even while streaming.',
    expectedBehavior:
      'The header names the language, long lines scroll inside the block and copy reports success.',
    controls: [],
    render(target, values) {
      void values;
      makeMarkdown(target, {
        source:
          '```ts\nconst veryLongLine = "this line is long enough to need horizontal scrolling inside the code block";\n```\n\n```\nno language\n```',
      });
    },
  },
  (frame) => markdownSource(frame),
);
