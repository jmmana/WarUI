import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A08-F19',
  title: 'Zoom, reflow and text spacing',
  description:
    'overflow="wrap" keeps long labels visible in narrow containers.',
  expectedBehavior: 'The label wraps and is never clipped.',
  markup: `<div style="inline-size:12rem;letter-spacing:0.12em;word-spacing:0.16em;line-height:1.5"><war-button block overflow="wrap">Download the complete quarterly report</war-button></div>`,
});
