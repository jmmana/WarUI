import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A10-F13',
  title: 'Scoped overrides per subtree',
  description:
    'Custom properties on a container affect only its buttons; nesting overrides.',
  expectedBehavior: 'Only the panel changes.',
  markup: `<war-button>Global</war-button><div style="--war-button-radius:0"><war-button>Square scope</war-button><div style="--war-button-radius:999px"><war-button>Nested pill</war-button></div></div>`,
});
