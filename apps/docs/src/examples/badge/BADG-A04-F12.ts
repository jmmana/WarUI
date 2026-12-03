import {
  badge,
  badgeExample,
  badgeSource,
  check,
  output,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A04-F12',
    title: 'Analytics-free hooks',
    description:
      'war-interaction reports every user interaction (click, dismiss, restore, clear, tooltip) as a plain object with an action and the counter value, so the host can measure itself. The library never sends anything, the payload holds no text or element, and a disabled badge reports nothing.',
    expectedBehavior:
      'Each click prints the exact payload the host would receive. With Disabled on, nothing is reported.',
    controls: [check('disabled', 'Disabled', false)],
    render(target, { disabled }) {
      const doc = target.ownerDocument;
      const status = output(doc, 'Payload: none yet');
      let count = 0;
      const item = badge(doc, '', [
        ['value', '4'],
        ['clickable', true],
        ['variant', 'primary'],
        ['label', 'unread'],
        ...(disabled ? ([['disabled', true]] as [string, true][]) : []),
      ]);
      item.addEventListener('war-interaction', (event) => {
        count += 1;
        status.textContent = `Payload #${count}: ${JSON.stringify((event as CustomEvent).detail)}`;
      });
      target.append(row(doc, item), status);
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['value', '4'],
      ['clickable', true],
      ['label', 'unread'],
    ]),
);
