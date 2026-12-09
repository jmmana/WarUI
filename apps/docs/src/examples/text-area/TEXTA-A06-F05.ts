import {
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F05',
    title: 'Email composer body',
    description:
      'Provides optional signature insertion, collapsible quoted reply preservation, and an accessible send guard for empty messages.',
    expectedBehavior:
      'Clicking Insert signature appends the signature; sending without a message body is blocked and announced.',
    controls: [check('sendGuard', 'Enable empty-send guard', true)],
    render(target, { sendGuard }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'email'],
        ['label', 'Reply body'],
        ['signature', 'Alex Rivera\nSupport Engineering'],
        [
          'quoted-text',
          'On Mon, Sam wrote:\nCan you share the updated timeline?',
        ],
        ['send-guard', Boolean(sendGuard)],
      ]);
      const status = readout(
        doc,
        'Try inserting a signature or clicking Send.',
      );
      el.addEventListener('war-text-area-send-blocked', (e) => {
        const d = (e as CustomEvent<{ message: string }>).detail;
        status.textContent = `Blocked: ${d.message}`;
      });
      el.addEventListener('war-text-area-send', (e) => {
        const d = (e as CustomEvent<{ value: string }>).detail;
        status.textContent = `Sent (${d.value.length} chars including quoted thread).`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'email'],
      ['label', 'Reply body'],
      ['signature', 'Alex Rivera'],
    ]),
);
