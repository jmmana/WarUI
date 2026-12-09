import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F03',
  title: 'Config controls with live generated source',
  description:
    'Every control below drives a real war-button and the source panel mirrors the attributes.',
  expectedBehavior: 'Toggling a control changes the button and its source.',
  markup: `<war-button variant="tonal" size="lg">Configurable</war-button>`,
});
