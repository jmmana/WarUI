import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F10',
  'Custom menu item renderer / template slot (slot="item")',
  'itemTemplate replaces the content of every entry.',
  {
    setup: ({ split, doc }) => {
      split.itemTemplate = (item) => {
        const row = doc.createElement('span');
        row.textContent = `${item.label.toUpperCase()} · ${item.id}`;
        return row;
      };
    },
    code: "split.itemTemplate = (item) => {\n  const row = doc.createElement('span');\n  row.textContent = `${item.label.toUpperCase()} \u00b7 ${item.id}`;\n  return row;\n};",
  },
);
