import type { Example } from '../../lib/examples.js';
import { attachTooltips } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { attachTooltips } from '@warlockcode/warui-core';\nimport { createPeopleGrid, mountGridDemo } from './_demo/index.js';\n\n    const grid = createPeopleGrid(200);\n    grid.setColumnWidth('address', 120);\n    const demo = mountGridDemo(target, { grid });\n    attachTooltips(demo.view.element, {\n      selector: '[role=gridcell], [role=columnheader]',\n      resolve(element) {\n        const column = grid.getColumns()[Number(element.dataset.col)];\n        if (element.getAttribute('role') === 'columnheader')\n          return column?.id === 'balance' ? { content: 'Balance in US dollars, updated nightly' } : undefined;\n        return column?.id === 'address'\n          ? { content: element.textContent ?? '', overflowOnly: true }\n          : undefined;\n      },\n    });";

export default {
  featureId: 'GRID-A07-F22',
  title: 'Cell and header tooltips',
  description:
    "Columns can define a `tooltip` as a field, a function or a framework template. Header tooltips are configured separately. Tooltips show on hover after a delay and on keyboard focus, and can be dismissed with Escape. An 'overflow only' mode shows them only when text is truncated.",
  expectedBehavior:
    'Hover or focus a cut off Address to read it, or the Balance header for its meaning. Escape closes the tooltip.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'tooltip',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'tooltipRenderer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'headerTooltip',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'tooltipMode',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(200);
    grid.setColumnWidth('address', 120);
    const demo = mountGridDemo(target, { grid });
    attachTooltips(demo.view.element, {
      selector: '[role=gridcell], [role=columnheader]',
      resolve(element) {
        const column = grid.getColumns()[Number(element.dataset.col)];
        if (element.getAttribute('role') === 'columnheader')
          return column?.id === 'balance'
            ? { content: 'Balance in US dollars, updated nightly' }
            : undefined;
        return column?.id === 'address'
          ? { content: element.textContent ?? '', overflowOnly: true }
          : undefined;
      },
    });
  },
} satisfies Example;
