import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F11',
  'Scoped theming and inheritance',
  "Each region's theme is inherited by its group.",
  {
    attributes: [['label', 'Inherits']],
    setup: ({ stage, el, group }) => {
      for (const theme of ['light', 'dark']) {
        const region = el('div', '', { 'data-war-theme': theme });
        region.style.cssText =
          'padding:.5rem;background:var(--war-color-surface)';
        const copy = group({ label: `${theme} region` });
        region.append(copy);
        stage.append(region);
      }
    },
    code: "for (const theme of ['light', 'dark']) { const region = el('div', '', { 'data-war-theme': theme }); region.style.cssText = 'padding:.5rem;background:var(--war-color-surface)'; const copy = group({ label: `${theme} region` }); region.append(copy); stage.append(region); }",
  },
);
