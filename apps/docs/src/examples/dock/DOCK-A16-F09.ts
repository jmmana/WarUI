import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F09',
  'Stylable tab strip and tab parts',
  'The strip, tab and close parts can be styled with ::part.',
  {
    setup: ({ s, stage, button, el }) => {
      const rule = el(
        'style',
        'war-dock-manager::part(tab) { font-style: italic; }',
      );
      button('Style tabs', () => stage.append(rule));
      button('Remove style', () => rule.remove());
    },
    code: "const rule = el('style', 'war-dock-manager::part(tab) { font-style: italic; }');\nbutton('Style tabs', () => stage.append(rule));\nbutton('Remove style', () => rule.remove());",
  },
);
