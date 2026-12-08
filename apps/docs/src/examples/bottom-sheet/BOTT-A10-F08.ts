import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F08',
  title: 'Tree-shakeable modular subpath exports (@warui/core/bottom-sheet)',
  expected:
    'Import only this component from its subpath; it is the same element the package root exports.',
  setup: (sheet, k) =>
    sheet.addEventListener('war-after-open', async () => {
      const { WarBottomSheet } =
        await import('@warlockcode/warui/components/bottom-sheet/war-bottom-sheet.js');
      k.log(
        `subpath class is the registered one: ${customElements.get('war-bottom-sheet') === WarBottomSheet}`,
      );
    }),
  files: {
    html: [
      {
        name: 'main.js',
        code: `import '@warlockcode/warui/components/bottom-sheet/war-bottom-sheet.js';\n\ndocument.querySelector('war-bottom-sheet').openSheet();\n`,
      },
    ],
  },
});
