import { frameworkExample } from '../../lib/combo-framework.js';
import { livePanel } from '../../lib/combo-panels.js';
import { writeTransfer, optionsFromTransferOrLoader } from '@warlockcode/warui';

export default frameworkExample(
  'COMB-A13-F13',
  'Nuxt 3 Integration via Module',
  'Options fetched on the server travel in a JSON payload and are reused on the client, so the loader does not run twice. Navigate away and back with the button.',
  {
    page: `<script setup>
const { data } = await useAsyncData('countries', () => $fetch('/api/countries'));
</script>
<WarComboBox v-model="country" :options="data" />`,
    'nuxt.config': `export default defineNuxtConfig({
  modules: ['@warlockcode/warui-nuxt'],
  warui: { idPrefix: 'app' },
});`,
  },
  {
    panel: (doc, box) => {
      const out = doc.createElement('output');
      out.setAttribute('data-panel', '');
      let fetches = 0;
      const mount = async () => {
        const holder = doc.createElement('div');
        holder.innerHTML = writeTransfer('countries', ['Peru', 'Chile']);
        const r = await optionsFromTransferOrLoader(
          'countries',
          () => {
            fetches += 1;
            return Promise.resolve(['Peru', 'Chile']);
          },
          holder,
        );
        box.options = [...r.options];
        out.textContent = JSON.stringify({ fetched: r.fetched, fetches });
      };
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Navigate away and back';
      button.addEventListener('click', () => void mount());
      void mount();
      const wrap = doc.createElement('div');
      wrap.append(button, out);
      return wrap;
    },
  },
);
