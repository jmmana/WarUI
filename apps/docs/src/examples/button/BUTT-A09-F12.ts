import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F12',
  title: 'Long label expansion',
  description: 'overflow="wrap" lets long translations take several lines.',
  expectedBehavior: 'German text wraps without clipping.',
  markup: `<div style="inline-size:12rem" lang="de"><war-button block overflow="wrap" style="hyphens:auto">Benachrichtigungseinstellungen speichern</war-button></div>`,
});
