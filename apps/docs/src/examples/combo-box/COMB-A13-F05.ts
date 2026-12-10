import { frameworkExample, svelteBinding } from '../../lib/combo-framework.js';

export default frameworkExample(
  'COMB-A13-F05',
  'Svelte 5 Adapter with Bindable Props and Snippets',
  'A use:comboBox action keeps bind:value, bind:inputValue and bind:open in step with the element and reports the active option.',
  {
    runes: `<script>
  import { comboBox } from '@warlockcode/warui';
  let value = $state('Japan');
  let open = $state(false);
</script>
<war-combo-box use:comboBox={{ value, open, options,
  onValueChange: (v) => (value = v), onOpenChange: (o) => (open = o) }} />`,
    snippet: `<war-combo-box use:comboBox={{ options }}>
  {#snippet option(item)}<mark>{item}</mark>{/snippet}
</war-combo-box>`,
  },
  {
    panel: (doc, box, log) => {
      const out = doc.createElement('output');
      svelteBinding(box, (line) => {
        out.textContent = line;
        log.textContent = line;
      });
      return out;
    },
    actions: [
      [
        'Replace the options list',
        (box) => {
          box.options = ['Red', 'Green'];
        },
      ],
    ],
  },
);
