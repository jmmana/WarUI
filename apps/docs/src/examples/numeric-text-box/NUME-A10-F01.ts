import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A10-F01',
  'Plain JavaScript usage',
  'Create the element and listen to war-change.',
  {
    fields: [
      [
        ['label', 'Plain JS'],
        ['value', '1'],
        ['show-spinners', true],
        ['testing', true],
      ],
    ],
    readout: (f) =>
      `war-change: ${f[0]!.eventLog?.filter((e: { name: string }) => e.name === 'war-change').at(-1)?.detail.value ?? 'step the value'}`,
    sources: {
      html: `<war-numeric-text-box label="Plain JS" value="1" show-spinners></war-numeric-text-box>
<script type="module">
  const field = document.querySelector('war-numeric-text-box');
  field.addEventListener('war-change', (event) => console.log(event.detail.value));
</script>`,
    },
  },
);
