import {
  check,
  divider,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A03-F03',
    title: 'In toolbars and button groups',
    description:
      'Draws short vertical dividers between toolbar groups; the height follows the content.',
    expectedBehavior:
      'A vertical line separates the groups. Wrapping lets the toolbar flow onto more lines.',
    controls: [check('wrap', 'Wrap', false)],
    render(target, { wrap }) {
      const doc = target.ownerDocument;
      const bar = host(
        doc,
        'div',
        { role: 'toolbar', 'aria-label': 'Formatting' },
        text(doc, 'Bold'),
        text(doc, 'Italic'),
        divider(doc, '', [['for', 'toolbar']]),
        text(doc, 'Left'),
        text(doc, 'Centre'),
        divider(doc, '', [['for', 'toolbar']]),
        text(doc, 'Link'),
      );
      bar.style.display = 'flex';
      bar.style.alignItems = 'center';
      bar.style.gap = 'var(--war-space-sm)';
      bar.style.flexWrap = wrap ? 'wrap' : 'nowrap';
      if (wrap) bar.style.maxInlineSize = '9rem';
      target.append(bar);
    },
  },
  (frame) => dividerSource(frame, '', [['for', 'toolbar']]),
);
