import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F11',
  'Scoped theming and inheritance',
  'A themed ancestor themes the list inside it.',
  {
    setup: ({ d, stage, el, make }) => {
      const dark = el('div', '', {
        'data-war-theme': 'dark',
        style:
          'order:3;padding:.5rem;background:var(--war-color-surface);color:var(--war-color-on-surface)',
      });
      stage.append(dark);
      const inner = make({ label: 'Inside a dark panel' });
      inner.items = d.items;
      inner.container = d.container;
      dark.append(inner);
    },
    code: "const dark = el('div', '', { 'data-war-theme': 'dark', style: 'order:3;padding:.5rem;background:var(--war-color-surface);color:var(--war-color-on-surface)' });\nstage.append(dark);\nconst inner = make({ label: 'Inside a dark panel' });\ninner.items = d.items;\ninner.container = d.container;\ndark.append(inner);",
  },
);
