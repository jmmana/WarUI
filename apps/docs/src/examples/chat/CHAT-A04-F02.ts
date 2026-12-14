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
    featureId: 'CHAT-A04-F02',
    title: 'Streaming-tolerant partial markdown',
    description:
      'While text arrives, unclosed bold, code, fences and links render as closed constructs; tables appear once the delimiter row is complete.',
    expectedBehavior:
      'Dragging through the text never shows stray asterisks or backticks, and the final render equals the full render.',
    controls: [
      {
        name: 'mode',
        label: 'Incomplete link',
        type: 'select',
        default: 'text',
        options: [
          { value: 'text', label: 'text' },
          { value: 'disabled-link', label: 'disabled-link' },
        ],
      },
    ],
    render(target, values) {
      void values;
      const el = makeMarkdown(target, {
        streaming: true,
        source: '',
        incompleteLinkMode: String(values.mode),
      });
      const out = status(target);
      const input = target.ownerDocument.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = String(markdownSample.length);
      input.value = '0';
      input.setAttribute('aria-label', 'Characters received');
      input.addEventListener('input', () => {
        const n = Number(input.value);
        el.source = markdownSample.slice(0, n);
        el.streaming = n < markdownSample.length;
        out.textContent = `${n} of ${markdownSample.length} characters`;
      });
      target.prepend(input);
    },
  },
  (frame) => markdownSource(frame),
);
