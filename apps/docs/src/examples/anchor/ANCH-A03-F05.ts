import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  "ANCH-A03-F05",
  "Horizontal and tabs-style anchors",
  "orientation=\"horizontal\" lays the links out like tabs.",
  {
    setup: ({ d, stage }) => {
      stage.style.flexDirection = 'column';
      d.style.inlineSize = '100%';
      d.orientation = 'horizontal';
    },
    code: "stage.style.flexDirection = 'column';\nd.style.inlineSize = '100%';\nd.orientation = 'horizontal';",
  },
);
