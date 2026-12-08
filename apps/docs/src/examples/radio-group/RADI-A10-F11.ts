import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F11', {
  title: 'Lazy loading and bundlers',
  text: 'The component module can be imported only when needed.',
  setup({ button }) {
    button('Import on demand', async () => {
      await import('@warlockcode/warui');
      return 'Loaded';
    });
  },
  code: {
    html: '<war-radio-group label="Plan"></war-radio-group>\n<script type="module">\n  await import("@warlockcode/warui/components/radio-group/war-radio-group");\n</script>',
  },
});
