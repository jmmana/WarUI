import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F14',
  title: 'Copy-to-clipboard button',
  description: 'war-copy-button sits beside war-button actions.',
  expectedBehavior: 'The value is copied and success is shown, then reset.',
  markup: `<war-button-group label="Link" attached="false"><war-button>Open</war-button></war-button-group>
<war-copy-button value="https://ui.warlockcode.com" success-duration="1500">Copy link</war-copy-button>`,
  setup(stage, log) {
    stage.addEventListener('war-copy-success', (event) => log('copied'));
  },
});
