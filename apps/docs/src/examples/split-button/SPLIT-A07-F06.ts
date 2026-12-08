import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  "SPLIT-A07-F06",
  "Bidirectional text isolation (<bdi>) for mixed LTR/RTL labels & menu items",
  "Labels and entries are isolated for mixed direction text.",
  {
    setup: ({ d, button }) => {
      d.dir = 'rtl';
      d.label = 'حفظ في Drive (v2)';
      d.items = [{ id: 'a', label: 'نشر على GitHub', description: 'فرع main' }];
      button('Open', () => d.show());
    },
    code: "d.dir = 'rtl';\nd.label = 'حفظ في Drive (v2)';\nd.items = [{ id: 'a', label: 'نشر على GitHub', description: 'فرع main' }];\nbutton('Open', () => d.show());",
  },
);
