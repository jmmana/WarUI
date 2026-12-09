import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F16',
  'Custom tab templates',
  'A tabTemplate function replaces the content of every tab.',
  {
    setup: ({ s, log, button }) => {
      button('Numbered tabs', () => {
        s.tabTemplate = (pane, context) =>
          `${context.index + 1}. ${pane.title}${context.active ? ' *' : ''}`;
      });
      button('Default tabs', () => {
        s.tabTemplate = null;
      });
    },
    code: "button('Numbered tabs', () => {\n  s.tabTemplate = (pane, context) => `${context.index + 1}. ${pane.title}${context.active ? ' *' : ''}`;\n});\nbutton('Default tabs', () => {\n  s.tabTemplate = null;\n});",
  },
);
