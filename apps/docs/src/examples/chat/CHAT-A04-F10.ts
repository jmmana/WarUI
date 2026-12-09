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
    featureId: 'CHAT-A04-F10',
    title: 'Content security policy for model output',
    description:
      'Remote images are blocked unless their origin is allowed, which closes the image-URL exfiltration path. urlTransform can rewrite or reject any URL.',
    expectedBehavior:
      'The image shows a placeholder with a Load image button and war-chat-content-blocked is reported.',
    controls: [],
    render(target, values) {
      void values;
      const out = status(target);
      const el = makeMarkdown(target, {
        source:
          'Before ![tracking pixel](https://images.example.com/a.png?leak=secret) after',
      });
      el.addEventListener('war-chat-content-blocked', (e) => {
        const d = (e as CustomEvent<{ kind: string; reason: string }>).detail;
        out.textContent = `Blocked ${d.kind}: ${d.reason}`;
      });
    },
  },
  (frame) => markdownSource(frame),
);
