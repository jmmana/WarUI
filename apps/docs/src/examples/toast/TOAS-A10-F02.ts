import { choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F02',
  title: 'Web Components adapter (<war-toaster>)',
  description:
    'Use the toaster from plain HTML with attributes, properties and events.',
  expectedBehavior:
    'Change the attributes and fire a toast; the same element works from HTML, a CMS or any framework.',
  controls: [
    choice('position', 'position', 'bottom-end', [
      'bottom-end',
      'bottom-start',
      'top-end',
      'top-start',
    ]),
    text('max', 'max-visible', '3'),
  ],
  code: '<war-toaster toaster-id="demo" position="bottom-end" max-visible="3"></war-toaster>\n<script type="module">\n  import { toast } from \'@warlockcode/warui\';\n  toast(\'Hello\');\n</script>',
  run({ toast, button, log, region, values, store }) {
    const toaster = region as unknown as {
      position: string;
      maxVisible: number;
    };
    toaster.position = String(values.position);
    toaster.maxVisible = Number(values.max);
    store.on('visible', (event) => log(`event visible: ${event.id}`));
    button('Fire toast', () =>
      toast(`Toast ${Date.now() % 1000}`, { duration: 3000 }),
    );
    button('Dismiss all', () => store.dismissAll());
  },
});
