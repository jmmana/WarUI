import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F02',
  'Recent / pinned secondary actions grouping',
  'Pinned entries stay on top and recent ones are grouped.',
  {
    setup: ({ d }) => {
      d.favorites = ['template'];
      d.recent = true;
    },
    code: "d.favorites = ['template'];\nd.recent = true;",
  },
);
