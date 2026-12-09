import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F12',
  title: 'Focus ring tokens',
  description: 'Ring colour, width and offset are custom properties.',
  expectedBehavior: 'Tabbing shows the custom ring.',
  markup: `<war-button style="--war-button-focus-ring-width:4px;--war-button-focus-ring-offset:4px;--war-button-focus-ring-color:Highlight">Tab to me</war-button>`,
});
