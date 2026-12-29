import { createDashboardController } from '@warlockcode/warui/components/dashboard-layout/dashboard-headless';
import { liveDashboard, sampleItems } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F22',
  'Headless mode',
  'createDashboardController keeps the layout and gives each element its attributes and handlers; the markup below is plain page code. Space picks a panel up, arrows move it, Shift with arrows resizes it.',
  {
    code: "import { createDashboardController } from '@warlockcode/warui/components/dashboard-layout/dashboard-headless';\n\nconst dashboard = createDashboardController({ items, onChange: draw });\nObject.assign(tile, dashboard.getTileProps(item.id));",
    async setup({ doc, stage, log, select, s }) {
      s.remove();
      let style = 'div';
      const root = doc.createElement('div');
      stage.append(root);
      const spread = (node: Element, props: Record<string, unknown>) => {
        for (const [key, value] of Object.entries(props)) {
          if (key.startsWith('on'))
            node.addEventListener(key.slice(2), value as EventListener);
          else if (key === 'style') {
            const target = (node as HTMLElement).style;
            for (const [name, v] of Object.entries(value as object))
              target.setProperty(name, String(v));
          } else if (value === true) node.setAttribute(key, '');
          else if (value !== undefined && value !== false)
            node.setAttribute(key, String(value));
        }
        return node;
      };
      const svgNode = (name: string) =>
        doc.createElementNS('http://www.w3.org/2000/svg', name);
      const dashboard = createDashboardController({
        items: sampleItems(),
        onChange: () => draw(),
      });
      function draw() {
        const focused = doc.activeElement?.getAttribute('data-id');
        const svg = style === 'svg';
        const box = svg
          ? svgNode('svg')
          : doc.createElement(style === 'list' ? 'ul' : 'div');
        const container = dashboard.getContainerProps();
        spread(box, container);
        if (svg) box.setAttribute('width', '960');
        if (svg)
          box.setAttribute(
            'height',
            String(
              parseFloat((container['style'] as { height: string }).height),
            ),
          );
        for (const item of dashboard.items) {
          const tile = svg
            ? svgNode('rect')
            : doc.createElement(style === 'list' ? 'li' : 'div');
          spread(tile, dashboard.getTileProps(item.id, {}, { svg }));
          if (svg) tile.setAttribute('fill', 'none');
          if (svg) tile.setAttribute('stroke', 'currentColor');
          if (!svg) {
            (tile as HTMLElement).style.setProperty('outline', '1px solid');
            const grip = spread(
              doc.createElement('button'),
              dashboard.getHandleProps(item.id),
            );
            grip.textContent = item.id;
            tile.append(grip);
          }
          box.append(tile);
        }
        root.replaceChildren(box);
        if (focused)
          root.querySelector<HTMLElement>(`[data-id="${focused}"]`)?.focus();
        log(
          JSON.stringify(dashboard.getTileProps('orders'), (_, v: unknown) =>
            typeof v === 'function' ? 'handler' : v,
          ).slice(0, 200),
        );
      }
      select('Render as', ['div', 'list', 'svg'], 'div', (v) => {
        style = v;
        draw();
      });
      draw();
    },
  },
);
