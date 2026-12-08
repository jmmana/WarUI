import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "const { selection, demo } = mountSelectDemo(target, { keyboard: true });\ndemo.button('Select row 400 and show it', () => {\n  selection.set(['400']);\n  demo.view.scrollToRow(399);\n});\ndemo.button('Back to top', () => demo.view.scrollToRow(0));";

export default {
  featureId: 'GRID-A11-F23',
  title: 'Focus and selection with row and column virtualization',
  description:
    'Ensures that keyboard focus and selection work when only a window of rows and columns exists in the DOM. The focused cell is kept rendered even when scrolled away, and ARIA counts reflect the full data set. Without this, virtualization breaks screen readers and focus.',
  expectedBehavior:
    'Ctrl+End reaches the last of 500 virtualized rows and the selection stays after scrolling back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'scrollToRow',
      description: 'Renders a virtualized row before focusing it.',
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
    const { selection, demo } = mountSelectDemo(target, { keyboard: true });
    demo.button('Select row 400 and show it', () => {
      selection.set(['400']);
      demo.view.scrollToRow(399);
    });
    demo.button('Back to top', () => demo.view.scrollToRow(0));
  },
} satisfies Example;
