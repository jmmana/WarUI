import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  region,
} from '../../lib/badge-example.js';

const parts = ['base', 'count', 'icon', 'label', 'dot'];
const styles: Record<string, string> = {
  outline: 'outline: 2px dashed var(--war-color-danger); outline-offset: 2px;',
  background:
    'background: var(--war-color-warning-container); color: var(--war-color-on-warning-container);',
  'large text': 'font-size: var(--war-font-size-lg);',
};

export default badgeExample(
  {
    featureId: 'BADG-A06-F05',
    title: 'Exposed parts',
    description:
      'The badge exposes base, count (numeric text only), label, icon, status, dot (empty badge), tooltip and empty as ::part() names. The list is stable. Part styles cannot remove the focus ring: it is drawn on the host, outside every part.',
    expectedBehavior:
      'The chosen part changes; behaviour and focus are untouched.',
    controls: [
      choice('part', 'Part', 'base', parts),
      choice('style', 'Style', 'outline', Object.keys(styles)),
    ],
    api: [
      { kind: 'css-part', name: 'base', description: 'Badge container.' },
      { kind: 'css-part', name: 'count', description: 'Numeric text.' },
      { kind: 'css-part', name: 'dot', description: 'Mark of an empty badge.' },
    ],
    render(target, { part, style }) {
      const doc = target.ownerDocument;
      const css = doc.createElement('style');
      css.textContent = `war-badge.part-demo::part(${String(part)}) { ${styles[String(style)] ?? ''} }`;
      const items = [
        badge(doc, '', [
          ['text', '12'],
          ['icon', '★'],
          ['variant', 'primary'],
          ['tabindex', '0'],
        ]),
        badge(doc, '', [
          ['label', 'Unread'],
          ['variant', 'danger'],
        ]),
      ];
      for (const item of items) item.classList.add('part-demo');
      target.append(css, region(doc, undefined, ...items));
    },
  },
  (frame) =>
    `${badgeSource(frame, '', [
      ['text', '12'],
      ['icon', '★'],
    ])}\n/* war-badge::part(count) { font-size: 1.25rem; } */`,
);
