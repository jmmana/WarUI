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
    featureId: 'TEXTA-A01-F11',
    title: 'Controlled mode',
    description:
      'Lets the host own the text value, accepting or rejecting edits while keeping the caret steady with no event loops.',
    expectedBehavior:
      'When digits are blocked, typing numbers is refused without moving the caret; letters are accepted by the host.',
    controls: [check('blockDigits', 'Reject digits', true)],
    render(target, { blockDigits }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Controlled note'],
        ['controlled', true],
        ['value', 'Letters only'],
      ]) as HTMLElement & { value: string };
      const status = readout(doc, 'Host value: "Letters only"');

      el.addEventListener('war-text-area-input', (event) => {
        const proposed = String((event as CustomEvent).detail.value);
        if (blockDigits && /\d/.test(proposed)) {
          status.textContent = `Rejected "${proposed}" (digits blocked)`;
          return;
        }
        el.value = proposed;
        status.textContent = `Host value: "${proposed}"`;
      });

      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Controlled note'],
      ['controlled', true],
      ['value', 'Letters only'],
    ]),
);
