import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A14-F12',
  title: 'Copy-paste recipes gallery',
  description: 'Common recipes are built from real war-button attributes.',
  expectedBehavior: 'Each recipe is a live button.',
  markup: `<war-button variant="solid" intent="primary" ripple>Primary action</war-button><war-button variant="outlined" intent="danger">Delete</war-button><war-button variant="ghost" icon-only aria-label="Settings">s</war-button><war-button variant="link" href="#docs">Read the docs</war-button>`,
});
