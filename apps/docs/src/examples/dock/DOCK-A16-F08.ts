import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F08',
  'Stylable divider parts',
  'The divider part can be styled from outside with ::part(divider).',
  {
    setup: ({ s, stage, button, el }) => {
      const rule = el(
        'style',
        'war-dock-manager::part(divider) { background: currentColor; opacity: 0.4; }',
      );
      button('Style dividers', () => stage.append(rule));
      button('Remove style', () => rule.remove());
    },
    code: "const rule = el('style', 'war-dock-manager::part(divider) { background: currentColor; opacity: 0.4; }');\nbutton('Style dividers', () => stage.append(rule));\nbutton('Remove style', () => rule.remove());",
  },
);
