import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F05',
  'Exclusive open-menu coordination across multiple split buttons (group / exclusiveOpen)',
  'Buttons of one group never have two menus open.',
  {
    setup: ({ d, button, make }) => {
      d.group = 'docs-exclusive';
      const other = make({ label: 'Export' });
      other.group = 'docs-exclusive';
      button('Open first', () => d.show());
      button('Open second', () => other.show());
    },
    code: "d.group = 'docs-exclusive';\nconst other = make({ label: 'Export' });\nother.group = 'docs-exclusive';\nbutton('Open first', () => d.show());\nbutton('Open second', () => other.show());",
  },
);
