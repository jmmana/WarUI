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
    featureId: 'CHAT-A04-F01',
    title: 'Safe markdown rendering',
    description:
      'Headings, emphasis, lists, quotes, tables, task lists and code render to DOM through templates. Raw HTML stays text.',
    expectedBehavior:
      'The sample renders as formatted content and the script tag below is shown as plain text.',
    controls: [],
    render(target, values) {
      void values;
      makeMarkdown(target, {
        source:
          markdownSample +
          '\n\n<script>alert(1)</script> <img src=x onerror=alert(1)>',
      });
    },
  },
  (frame) => markdownSource(frame),
);
