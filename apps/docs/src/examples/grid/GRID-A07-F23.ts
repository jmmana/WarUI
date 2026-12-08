import type { Example } from '../../lib/examples.js';
import { createRendererSelector } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { createRendererSelector } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    const kinds = [true, 42, '#3366cc', ['alpha', 'beta'], 'plain text'] as const;\n    const rows = Array.from({ length: 30 }, (_, i) => ({\n      id: i,\n      setting: `Setting ${i + 1}`,\n      value: kinds[i % kinds.length] as unknown,\n    }));\n    const selector = createRendererSelector<(typeof rows)[number]>(({ value }) => {\n      if (typeof value === 'boolean')\n        return {\n          renderer: (host) => {\n            const box = document.createElement('input');\n            box.type = 'checkbox';\n            box.checked = value;\n            box.disabled = true;\n            box.setAttribute('aria-label', 'Enabled');\n            host.append(box);\n          },\n        };\n      if (typeof value === 'number')\n        return { renderer: (host) => host.append(`# ${value}`) };\n      if (typeof value === 'string' && value.startsWith('#'))\n        return {\n          renderer: (host) => {\n            const swatch = document.createElement('span');\n            Object.assign(swatch.style, { display: 'inline-block', width: '14px', height: '14px', background: value, marginInlineEnd: '6px' });\n            host.append(swatch, value);\n          },\n        };\n      if (Array.isArray(value))\n        return {\n          renderer: (host) => {\n            for (const tag of value as string[]) {\n              const chip = document.createElement('span');\n              Object.assign(chip.style, { border: '1px solid var(--war-color-border)', borderRadius: '999px', padding: '0 8px', marginInlineEnd: '4px' });\n              chip.textContent = tag;\n              host.append(chip);\n            }\n          },\n        };\n      return undefined;\n    });\n    mountGridDemo(target, {\n      label: 'Settings',\n      data: rows,\n      columns: [\n        { id: 'setting', field: 'setting', header: 'Setting', width: 180 },\n        { id: 'value', field: 'value', header: 'Value', width: 220 },\n      ],\n      renderCell: (host, row, columnId, value) =>\n        columnId === 'value' && selector.render(host, { value, row, columnId }),\n    });";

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
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'RendererSelection',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'cellRenderer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editorSelector',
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
