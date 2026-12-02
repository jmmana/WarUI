import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F04',
    title: 'Clickable chip',
    description:
      'A clickable chip is a button with hover, focus and pressed states. A disabled chip ignores clicks.',
    expectedBehavior:
      'Each click or Enter/Space press increments the counter; with disabled checked nothing happens.',
    controls: [check('disabled', 'Disabled')],
    render(target, { disabled }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [
        ['label', 'Click me'],
        ['clickable', true],
      ];
      if (disabled) attributes.push(['disabled', true]);
      const el = chip(doc, '', attributes);
      const out = doc.createElement('output');
      let clicks = 0;
      out.textContent = 'Clicks: 0';
      el.addEventListener('war-click', () => {
        clicks += 1;
        out.textContent = `Clicks: ${clicks}`;
      });
      target.append(row(doc, el, out));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Click me'],
      ['clickable', true],
    ]),
);
