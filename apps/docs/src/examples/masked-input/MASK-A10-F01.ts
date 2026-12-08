import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A10-F01',
  'Plain JavaScript usage',
  'A standard custom element: set attributes or properties and listen for events, several per page.',
  {
    fields: [
      [
        ['mask', '999-999'],
        ['name', 'code'],
      ],
    ],
    readout: state,
    sources: {
      html: `<script type="module">import '@warlockcode/warui';</script>
<war-masked-input label="Code" mask="999-999"></war-masked-input>
<script>
  document.querySelector('war-masked-input')
    .addEventListener('war-complete', (e) => console.log(e.detail.raw));
</script>`,
    },
    check: { type: '12', expect: 'value=12' },
  },
);
