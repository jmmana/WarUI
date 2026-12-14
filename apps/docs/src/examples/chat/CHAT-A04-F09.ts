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
    featureId: 'CHAT-A04-F09',
    title: 'Links: safe protocols and click event',
    description:
      'Only http, https, mailto and tel become links. javascript:, data: and obfuscated variants are shown as text. war-chat-link-click is cancelable.',
    expectedBehavior:
      'Safe links open in a new tab; hostile ones render as plain text; cancelling the event stops navigation.',
    controls: [],
    render(target, values) {
      void values;
      const out = status(target, 'No link clicked.');
      const el = makeMarkdown(target, {
        source:
          '[Safe](https://example.com) [Mail](mailto:a@example.com) [Bad](javascript:alert(1)) [Obfuscated](jAvA\tScRiPt:alert(1)) [Data](data:text/html,x)',
      });
      el.addEventListener('war-chat-link-click', (e) => {
        e.preventDefault();
        out.textContent = `Clicked ${(e as CustomEvent<{ href: string }>).detail.href} (navigation cancelled in this demo)`;
      });
    },
  },
  (frame) => markdownSource(frame),
);
