import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F07',
  'Dynamic item list updates while menu is open',
  'Replacing items while the menu is open updates it in place.',
  {
    setup: ({ d, button }) => {
      d.closeOnOutside = false;
      let n = 0;
      button('Open', () => d.show());
      button('Add entry', () => {
        n += 1;
        d.items = [...(d.items ?? []), { id: `n${n}`, label: `Added ${n}` }];
      });
    },
    code: "d.closeOnOutside = false;\nlet n = 0;\nbutton('Open', () => d.show());\nbutton('Add entry', () => { n += 1; d.items = [...(d.items ?? []), { id: `n${n}`, label: `Added ${n}` }]; });",
  },
);
