import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F04', {
  title: 'Vue integration',
  text: 'The Vue wrapper supports v-model, change and slots.',
  setup({ watch }) {
    watch('war-change');
  },
  code: {
    vue: '<WarRadioGroup v-model="plan" label="Plan" :options="plans" @change="save">\n  <span slot="footer">Prices exclude tax</span>\n</WarRadioGroup>',
  },
});
