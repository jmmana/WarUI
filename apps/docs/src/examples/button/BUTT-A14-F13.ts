import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F13',
  title: 'Source export flavours and import styles',
  description:
    'The source panel exports the same button as HTML, React, Angular, Vue and Blazor.',
  expectedBehavior: 'Switching framework changes the source, not the button.',
  markup: `<war-button variant="tonal" intent="success">Export me</war-button>`,
});
