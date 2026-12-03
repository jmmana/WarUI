import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F02',
    title: 'Inline SVG and custom markup',
    description:
      'Custom SVG goes in the default slot (your own DOM) or in the icon attribute as a string. Strings are parsed in an inert document and rebuilt from an allow-list, so scripts, event handlers, style, use and external URLs are dropped.',
    expectedBehavior:
      'Both buttons show the shape and inherit the colour and size; the string with a script and onload handler is rendered without running them.',
    controls: [
      choice('markup', 'Shape', 'circle', ['circle', 'square', 'invalid']),
    ],
    render(target, { markup }) {
      const doc = target.ownerDocument;
      const shape =
        markup === 'square'
          ? '<rect x="5" y="5" width="14" height="14" fill="currentColor"/>'
          : '<circle cx="12" cy="12" r="7" fill="currentColor"/>';
      const slotted = iconButton(doc, 'Slotted icon');
      slotted.innerHTML = `<svg viewBox="0 0 24 24">${shape}</svg>`;
      const unsafe = `<svg viewBox="0 0 24 24" onload="alert(1)">${shape}<script>alert(1)</script></svg>`;
      const text = markup === 'invalid' ? '<div>not an svg</div>' : unsafe;
      target.append(
        row(doc, slotted, iconButton(doc, 'String icon', [['icon', text]])),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '<svg viewBox="0 0 24 24">...</svg>', [
      ['label', 'Slotted icon'],
    ]),
);
