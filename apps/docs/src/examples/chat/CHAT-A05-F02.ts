import {
  composerExample,
  composerSource,
  makeComposer,
  status,
} from '../../lib/chat-example.js';

void status;

export default composerExample(
  {
    featureId: 'CHAT-A05-F02',
    title: 'Submit keys and IME safety',
    description:
      'Enter sends (Shift+Enter adds a line) or Ctrl/Cmd+Enter sends. Enter during IME composition never submits.',
    expectedBehavior:
      'war-chat-send reports the text; empty drafts do not send and the draft clears after a send.',
    controls: [
      {
        name: 'submitKey',
        label: 'Submit key',
        type: 'select',
        default: 'enter',
        options: [
          { value: 'enter', label: 'enter' },
          { value: 'mod+enter', label: 'mod+enter' },
        ],
      },
    ],
    render(target, values) {
      const out = status(target, 'Nothing sent yet.');
      const c = makeComposer(target, {
        'submit-key': String(values.submitKey),
      });
      c.addEventListener('war-chat-send', (e) => {
        out.textContent = `Sent: ${(e as CustomEvent<{ text: string }>).detail.text}`;
      });
    },
  },
  (frame) => composerSource(frame, [['submit-key', 'enter']]),
);
