import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'COMB-A13-F10',
  title: 'Server-Side Rendering of Initial Markup',
  description:
    'The server sends the label, the input with its selected value and the closed ARIA state; the popup is only included when ssrRenderPopup is set.',
  fixtures: ['combo-box', 'combo-box-open'],
});
