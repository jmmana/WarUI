import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst setDirection = (dir: 'ltr' | 'rtl') => {\n  c.demo.view.element.dir = dir;\n  c.layout.setDirection(dir);\n  c.render();\n};\nc.demo.select('Direction', [['ltr', 'Left to right'], ['rtl', 'Right to left']], (d) => setDirection(d as 'rtl'));\nc.demo.button('Pin Name to start', () => c.layout.pin('name', 'start'));\nc.headerKeys((id, event) => {\n  if (!event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return false;\n  c.layout.keyboardResize(id, event.key);\n  return true;\n});";

export default {
  featureId: 'GRID-A08-F26',
  title: 'RTL-Aware Column Management',
  description:
    'All column management behaviour mirrors correctly in right-to-left layouts: resize handles, pin sides, drag indicators, keyboard arrows and menu placement. WarGrid is then usable for Arabic, Hebrew and Persian interfaces.',
  expectedBehavior:
    "In RTL, resize handles appear on the inline-end edge, and dragging toward the inline-end widens the column. 'start' pins to the right side. Keyboard reorder with ArrowLeft moves toward the inline-end. The context menu opens aligned to the inline-start.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "gridOptions.direction ('ltr'|'rtl'|'auto')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "columnDef.pinned ('start'|'end' aliases)",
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
    const setDirection = (dir: 'ltr' | 'rtl') => {
      c.demo.view.element.dir = dir;
      c.layout.setDirection(dir);
      c.render();
    };
    c.demo.select(
      'Direction',
      [
        ['ltr', 'Left to right'],
        ['rtl', 'Right to left'],
      ],
      (d) => setDirection(d as 'rtl'),
    );
    c.demo.button('Pin Name to start', () => c.layout.pin('name', 'start'));
    c.headerKeys((id, event) => {
      if (
        !event.altKey ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
      )
        return false;
      c.layout.keyboardResize(id, event.key);
      return true;
    });
  },
} satisfies Example;
