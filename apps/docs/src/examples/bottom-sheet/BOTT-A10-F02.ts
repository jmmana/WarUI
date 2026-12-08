import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F02',
  title:
    'React 18 & 19 component (<WarBottomSheet>) with controlled open & JSX slots',
  expected:
    'The React wrapper drives the same element with a controlled open prop and JSX slots.',
  props: { actions: [{ id: 'ok', label: 'OK', primary: true }] },
  files: {
    react: [
      {
        name: 'Sheet.tsx',
        code: `import { useState } from 'react';\nimport { WarBottomSheet } from '@warlockcode/warui-react';\n\nexport function Sheet() {\n  const [open, setOpen] = useState(false);\n  return (\n    <>\n      <button onClick={() => setOpen(true)}>Open</button>\n      <WarBottomSheet open={open} controlled onOpenChange={(e) => setOpen(e.detail.open)}>\n        <h2 slot="header">Filters</h2>\n        <div slot="footer"><button>Apply</button></div>\n      </WarBottomSheet>\n    </>\n  );\n}\n`,
      },
    ],
  },
});
