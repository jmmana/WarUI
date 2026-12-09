import type { Example } from '../../lib/examples.js';
import { createRendererSelector } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createRendererSelector,
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const kinds = [true, 42, '#3366cc', ['alpha', 'beta'], 'plain text'] as const;
const rows = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  setting: \`Setting \${i + 1}\`,
  value: kinds[i % kinds.length] as unknown,
}));
const selector = createRendererSelector<(typeof rows)[number]>(({ value }) => {
  if (typeof value === 'boolean')
    return {
      renderer: (host) => {
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = value;
        box.disabled = true;
        box.setAttribute('aria-label', 'Enabled');
        host.append(box);
      },
    };
  if (typeof value === 'number')
    return { renderer: (host) => host.append(\`# \${value}\`) };
  if (typeof value === 'string' && value.startsWith('#'))
    return {
      renderer: (host) => {
        const swatch = document.createElement('span');
        Object.assign(swatch.style, {
          display: 'inline-block',
          width: '14px',
          height: '14px',
          background: value,
          marginInlineEnd: '6px',
        });
        host.append(swatch, value);
      },
    };
  if (Array.isArray(value))
    return {
      renderer: (host) => {
        for (const tag of value as string[]) {
          const chip = document.createElement('span');
          Object.assign(chip.style, {
            border: '1px solid var(--war-color-border)',
            borderRadius: '999px',
            padding: '0 8px',
            marginInlineEnd: '4px',
          });
          chip.textContent = tag;
          host.append(chip);
        }
      },
    };
  return undefined;
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Settings';
warGrid.rowData = rows;
warGrid.columns = [
  { id: 'setting', field: 'setting', header: 'Setting', width: 180 },
  { id: 'value', field: 'value', header: 'Value', width: 220 },
];
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  renderCell: (host, row, columnId, value) =>
    columnId === 'value' && selector.render(host, { value, row, columnId }),
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A07-F23',
  title: 'Value-based renderer selection',
  description:
    '`rendererSelector` chooses a different renderer per cell based on its value or row, for example a chart for arrays, a badge for errors or plain text otherwise. This supports heterogeneous columns, such as a property grid, without one oversized template.',
  expectedBehavior:
    'Each setting value is drawn by a renderer picked from its type: checkbox, number, color swatch or chips.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rendererSelector',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'RendererSelection',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'cellRenderer',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
    {
      kind: 'Option',
      name: 'editorSelector',
      description:
        'Specified name. In the snippet it comes from `<war-grid>` columns and the kit imported from the core package.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const kinds = [
      true,
      42,
      '#3366cc',
      ['alpha', 'beta'],
      'plain text',
    ] as const;
    const rows = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      setting: `Setting ${i + 1}`,
      value: kinds[i % kinds.length] as unknown,
    }));
    const selector = createRendererSelector<(typeof rows)[number]>(
      ({ value }) => {
        if (typeof value === 'boolean')
          return {
            renderer: (host) => {
              const box = document.createElement('input');
              box.type = 'checkbox';
              box.checked = value;
              box.disabled = true;
              box.setAttribute('aria-label', 'Enabled');
              host.append(box);
            },
          };
        if (typeof value === 'number')
          return { renderer: (host) => host.append(`# ${value}`) };
        if (typeof value === 'string' && value.startsWith('#'))
          return {
            renderer: (host) => {
              const swatch = document.createElement('span');
              Object.assign(swatch.style, {
                display: 'inline-block',
                width: '14px',
                height: '14px',
                background: value,
                marginInlineEnd: '6px',
              });
              host.append(swatch, value);
            },
          };
        if (Array.isArray(value))
          return {
            renderer: (host) => {
              for (const tag of value as string[]) {
                const chip = document.createElement('span');
                Object.assign(chip.style, {
                  border: '1px solid var(--war-color-border)',
                  borderRadius: '999px',
                  padding: '0 8px',
                  marginInlineEnd: '4px',
                });
                chip.textContent = tag;
                host.append(chip);
              }
            },
          };
        return undefined;
      },
    );
    mountGridDemo(target, {
      label: 'Settings',
      data: rows,
      columns: [
        { id: 'setting', field: 'setting', header: 'Setting', width: 180 },
        { id: 'value', field: 'value', header: 'Value', width: 220 },
      ],
      renderCell: (host, row, columnId, value) =>
        columnId === 'value' && selector.render(host, { value, row, columnId }),
    });
  },
} satisfies Example;
