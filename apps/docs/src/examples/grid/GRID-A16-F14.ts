import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    mountGroupingDemo(target, {\n      renderGroup(host, row, columnId, kit) {\n        if (columnId !== '__group' || row.kind !== 'group') return false;\n        const total = Number(kit.getGrandTotal().revenue);\n        const toggle = document.createElement('button');\n        toggle.type = 'button';\n        toggle.tabIndex = -1;\n        toggle.className = 'wgd-toggle';\n        toggle.textContent = row.expanded ? '\u25be' : '\u25b8';\n        toggle.setAttribute('aria-label', `${row.expanded ? 'Collapse' : 'Expand'} ${row.label}`);\n        toggle.addEventListener('click', (event) => {\n          event.stopPropagation();\n          kit.toggle(row.path);\n        });\n        const wrap = document.createElement('span');\n        wrap.style.paddingInlineStart = `${row.level * 16}px`;\n        if (row.level === 0) {\n          const share = Math.round((Number(row.aggregates.revenue) / total) * 100);\n          const bar = document.createElement('progress');\n          bar.max = 100;\n          bar.value = share;\n          bar.style.width = '60px';\n          bar.setAttribute('aria-label', `${row.label} share ${share}%`);\n          wrap.append(toggle, ` ${row.label} `, bar, ` ${share}%`);\n        } else wrap.append(toggle, ` ${row.label} \u00b7 ${row.count} sales`);\n        host.append(wrap);\n        return true;\n      },\n    });";

export default {
  featureId: 'GRID-A16-F14',
  title: 'Group row templates',
  description:
    'Developers can supply a template or render function for group rows to show custom content such as badges, progress bars or inline aggregates. The template receives the group key, level, count, aggregates and expansion state.',
  expectedBehavior:
    'Group rows use a custom template with a share bar; region rows have their own template and keep the toggle.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.groupRowTemplate',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.groupRowTemplateByLevel',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'GroupRowContext {key, level, path, count, aggregates, expanded}',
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
    mountGroupingDemo(target, {
      renderGroup(host, row, columnId, kit) {
        if (columnId !== '__group' || row.kind !== 'group') return false;
        const total = Number(kit.getGrandTotal().revenue);
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.tabIndex = -1;
        toggle.className = 'wgd-toggle';
        toggle.textContent = row.expanded ? '▾' : '▸';
        toggle.setAttribute(
          'aria-label',
          `${row.expanded ? 'Collapse' : 'Expand'} ${row.label}`,
        );
        toggle.addEventListener('click', (event) => {
          event.stopPropagation();
          kit.toggle(row.path);
        });
        const wrap = document.createElement('span');
        wrap.style.paddingInlineStart = `${row.level * 16}px`;
        if (row.level === 0) {
          const share = Math.round(
            (Number(row.aggregates.revenue) / total) * 100,
          );
          const bar = document.createElement('progress');
          bar.max = 100;
          bar.value = share;
          bar.style.width = '60px';
          bar.setAttribute('aria-label', `${row.label} share ${share}%`);
          wrap.append(toggle, ` ${row.label} `, bar, ` ${share}%`);
        } else wrap.append(toggle, ` ${row.label} · ${row.count} sales`);
        host.append(wrap);
        return true;
      },
    });
  },
} satisfies Example;
