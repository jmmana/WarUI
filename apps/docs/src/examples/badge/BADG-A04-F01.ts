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
    featureId: 'BADG-A04-F01',
    title: 'Clickable badge',
    description:
      'A badge with href becomes a link, one with clickable becomes a button. Both get hover and focus states and fire a cancelable war-click before they activate. A disabled badge ignores clicks, and unsafe URLs such as javascript: are rejected.',
    expectedBehavior:
      'Clicking or pressing Enter on the badge reports "war-click"; with Disabled on, nothing happens. The demo cancels the event so the link does not navigate.',
    controls: [
      check('link', 'Use a link (href)', false),
      check('disabled', 'Disabled', false),
    ],
    render(target, { link, disabled }) {
      const doc = target.ownerDocument;
      const status = output(doc);
      const attributes: [string, string | true][] = [
        ['variant', 'primary'],
        ...(link ? ([['href', '#inbox']] as [string, string][]) : [['clickable', true] as [string, true]]),
        ...(disabled ? ([['disabled', true]] as [string, true][]) : []),
      ];
      const item = badge(doc, '3 new', attributes);
      let clicks = 0;
      item.addEventListener('war-click', (event) => {
        event.preventDefault();
        clicks += 1;
        status.textContent = `war-click received (${clicks})`;
      });
      target.append(row(doc, item), status);
    },
  },
  (frame) =>
    badgeSource(frame, '3 new', [
      ['variant', 'primary'],
      ['href', '/inbox'],
    ]),
);
