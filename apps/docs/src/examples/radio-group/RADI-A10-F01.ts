import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F01', {
  title: 'Plain JavaScript usage',
  text: 'The element works with attributes, properties and standard events.',
  setup({ watch }) {
    watch('war-change');
  },
  code: {
    html: '<war-radio-group label="Plan" value="free">\n  <option value="free">Free</option>\n  <option value="team">Team</option>\n</war-radio-group>\n<script type="module">\n  import "@warlockcode/warui";\n  document.querySelector("war-radio-group").addEventListener("war-change", console.log);\n</script>',
  },
});
