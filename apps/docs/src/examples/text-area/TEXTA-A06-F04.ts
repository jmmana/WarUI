import {
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A06-F04',
    title: 'SMS and segment counter',
    description:
      'Calculates GSM-7 vs UCS-2 segments and remaining characters from data-driven rules, warning when characters trigger UCS-2 encoding.',
    expectedBehavior:
      'Typing long text updates segment count; adding an emoji or non-GSM accent warns about switching to UCS-2.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['pattern', 'sms'],
        ['label', 'SMS message'],
        ['value', 'Your delivery arrives today between 2pm and 4pm. Reply HELP for support or STOP to opt out of alerts from our dispatch team. Thank you for choosing Warlock Delivery!'],
      ]);
      const status = readout(doc, 'Add an emoji to observe UCS-2 encoding warning.');
      el.addEventListener('war-text-area-sms-change', (e) => {
        const d = (
          e as CustomEvent<{
            analysis: { encoding: string; segments: number; remaining: number };
          }>
        ).detail.analysis;
        status.textContent = `Encoding: ${d.encoding.toUpperCase()} · ${d.segments} segments · ${d.remaining} remaining`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['pattern', 'sms'],
      ['label', 'SMS message'],
    ]),
);
