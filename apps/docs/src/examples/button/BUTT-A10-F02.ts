import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F02',
  title: 'Radius and border tokens',
  description:
    '--war-button-radius and --war-button-border-width reshape the button.',
  expectedBehavior: 'Corners and border change.',
  markup: `<war-button variant="outlined" style="--war-button-radius:999px;--war-button-border-width:3px">Rounded</war-button>`,
});
