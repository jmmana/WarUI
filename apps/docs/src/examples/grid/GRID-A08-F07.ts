import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst said = c.demo.output('Announcement', 'Focus a header and press Alt+Arrow', 'Keyboard');\nc.headerKeys((id, event) => {\n  if (!event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return false;\n  const width = c.layout.keyboardResize(id, event.key, event.shiftKey);\n  said.textContent = `${c.layout.get(id).header} width ${width} pixels`;\n  return true;\n});";

export default {
  featureId: 'GRID-A08-F07',
  title: 'Keyboard Column Resizing',
  description:
    'With a header cell focused, users can resize the column using keyboard shortcuts. This is a WCAG-friendly alternative to pointer dragging.',
  expectedBehavior:
    'Alt+ArrowRight and Alt+ArrowLeft change the width by one step, and adding Shift uses the large step. The direction of the arrow keys is reversed in RTL. Focus stays on the header throughout. The live region announces the new width, or announces that a limit was reached.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.keyboardResizeStep',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.keyboardResizeLargeStep',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Event',
      name: 'event:columnResized',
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
    const said = c.demo.output(
      'Announcement',
      'Focus a header and press Alt+Arrow',
      'Keyboard',
    );
    c.headerKeys((id, event) => {
      if (
        !event.altKey ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
      )
        return false;
      const width = c.layout.keyboardResize(id, event.key, event.shiftKey);
      said.textContent = `${c.layout.get(id).header} width ${width} pixels`;
      return true;
    });
  },
} satisfies Example;
