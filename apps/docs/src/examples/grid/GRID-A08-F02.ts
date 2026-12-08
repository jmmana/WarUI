import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nc.autosizeOnDoubleClick();\nconst column = c.picker('Column');\nc.demo.button('Autosize column', () => c.layout.autosize([column.value], c.textWidth));";

export default {
  featureId: 'GRID-A08-F02',
  title: 'Double-Click to Autosize a Column',
  description:
    "Double-clicking a column's resize handle sizes that column to fit its widest visible content, including the header label. This saves users from guessing widths through repeated dragging.",
  expectedBehavior:
    "Double-clicking a handle measures the header and rendered cells, then sets the width to the maximum measured width plus padding. The change is clamped by minWidth and maxWidth. The columnResized event fires with source='autosize'.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.autosizeOnDoubleClick',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.autosizeIncludeHeader',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.autosizePadding',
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
    const c = mountColumnDemo(target);
    c.autosizeOnDoubleClick();
    const column = c.picker('Column');
    c.demo.button('Autosize column', () =>
      c.layout.autosize([column.value], c.textWidth),
    );
  },
} satisfies Example;
