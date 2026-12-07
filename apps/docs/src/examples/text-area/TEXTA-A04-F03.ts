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
    featureId: 'TEXTA-A04-F03',
    title: 'Prefix and suffix content',
    description:
      'Supports optional prefix, suffix, and corner action slots for icons, labels, and submit buttons with RTL-aware alignment.',
    expectedBehavior:
      'Enabling slots places leading and trailing controls neatly around the textarea without shifting empty fields.',
    controls: [
      check('showPrefix', 'Show prefix slot', true),
      check('showSuffix', 'Show suffix slot', true),
    ],
    render(target, { showPrefix, showSuffix }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Quick reply'],
        ['placeholder', 'Type your reply…'],
        ['rows', '2'],
      ]);
      const status = readout(doc, 'Use prefix and suffix slots for inline controls.');

      if (showPrefix) {
        const prefix = doc.createElement('span');
        prefix.slot = 'prefix';
        prefix.textContent = '💬';
        prefix.setAttribute('aria-hidden', 'true');
        el.append(prefix);
      }

      if (showSuffix) {
        const btn = doc.createElement('button');
        btn.slot = 'suffix';
        btn.type = 'button';
        btn.textContent = 'Send';
        btn.setAttribute('aria-label', 'Send message');
        btn.addEventListener('click', () => {
          const current = (el as HTMLElement & { value: string }).value;
          status.textContent = current
            ? `Sent: "${current}"`
            : 'Type a message before sending.';
        });
        el.append(btn);
      }

      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(
      frame,
      '<span slot="prefix">💬</span><button slot="suffix" type="button">Send</button>',
      [
        ['label', 'Quick reply'],
        ['placeholder', 'Type your reply…'],
      ],
    ),
);
