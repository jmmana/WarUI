import {
  anchor,
  badge,
  badgeExample,
  badgeSource,
  check,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A02-F04',
    title: 'Badge on icons and buttons',
    description:
      'A placed badge lets clicks and touches pass through to its host (host="interactive", the default), so the button keeps working and its focus ring stays visible. With host="static" the badge receives the pointer itself. A disabled host stays disabled.',
    expectedBehavior:
      'Clicking the button, also on the badge, increases the click count; with host static a click on the badge is not counted. Disabling the button stops counting.',
    controls: [
      choice('host', 'Host', 'interactive', ['interactive', 'static']),
      check('disabled', 'Disabled host', false),
    ],
    render(target, { host, disabled }) {
      const doc = target.ownerDocument;
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = '✉';
      button.setAttribute('aria-label', 'Messages');
      button.disabled = Boolean(disabled);
      const count = doc.createElement('output');
      let clicks = 0;
      count.textContent = 'Clicks: 0';
      button.addEventListener('click', () => {
        clicks += 1;
        count.textContent = `Clicks: ${clicks}`;
      });
      const box = anchor(
        doc,
        'square',
        button,
        badge(doc, '', [
          ['text', '5'],
          ['variant', 'danger'],
          ['shape', 'circle'],
          ['label', '5 unread messages'],
          ['placement', 'top-end'],
          ['host', String(host)],
        ]),
      );
      button.style.inlineSize = '100%';
      button.style.blockSize = '100%';
      target.append(row(doc, box, count));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '5'],
      ['variant', 'danger'],
      ['shape', 'circle'],
      ['label', '5 unread messages'],
      ['placement', 'top-end'],
      ['host', 'interactive'],
    ]),
);
