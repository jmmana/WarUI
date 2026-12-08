import type { Example } from '../../lib/examples.js';
import { and, createHtmlCells } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { and, createHtmlCells } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    const allowed = new Set(['B', 'I', 'A', 'CODE']);\n    const sanitizer = (html: string) => {\n      const template = document.createElement('template');\n      template.innerHTML = html;\n      for (const element of [...template.content.querySelectorAll('*')]) {\n        if (!allowed.has(element.tagName)) element.replaceWith(element.textContent ?? '');\n        else\n          for (const attribute of [...element.attributes])\n            if (attribute.name !== 'href') element.removeAttribute(attribute.name);\n      }\n      return template.innerHTML;\n    };\n    const warnings: string[] = [];\n    const onWarning = (m: string) => {\n      warnings.push(m);\n    };\n    let render = createHtmlCells({ sanitizer, onWarning });\n    const samples = [\n      '<b>Bold</b> and <i>italic</i>',\n      '<a href=\"https://example.com\">safe link</a>',\n      '<a href=\"javascript:alert(1)\">unsafe link</a>',\n      '<code>npm install</code><img src=x onerror=alert(1)>',\n    ];\n    const demo = mountGridDemo(target, {\n      label: 'Snippets',\n      data: Array.from({ length: 20 }, (_, i) => ({ id: i, html: samples[i % 4]! })),\n      columns: [{ id: 'html', field: 'html', header: 'Snippet', width: 420 }],\n      renderCell(host, row) {\n        render(host, row.html);\n        return true;\n      },\n    });\n    const out = demo.code('Warnings');\n    demo.toggle('Use sanitizer', true, (on) => {\n      render = createHtmlCells(on ? { sanitizer, onWarning } : { onWarning });\n      demo.view.refresh();\n      queueMicrotask(() => out.textContent = warnings.join('\\n'));\n    });";

export default {
  featureId: 'GRID-A07-F27',
  title: 'Opt-in trusted HTML with sanitizer hook',
  description:
    'When HTML output is genuinely needed, a column can set `html: true`. The grid then requires a sanitizer function, for example an app-provided DOMPurify-style sanitizer, or a TrustedHTML value. Without a sanitizer the column refuses to render HTML and falls back to escaped text.',
  expectedBehavior:
    'The Snippet column renders HTML through the demo sanitizer. Turn the sanitizer off to see escaped text and one warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'html',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'sanitizeHtml',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'GridOptions.sanitizer',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'TrustedHTML',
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
    const allowed = new Set(['B', 'I', 'A', 'CODE']);
    const sanitizer = (html: string) => {
      const template = document.createElement('template');
      template.innerHTML = html;
      for (const element of [...template.content.querySelectorAll('*')]) {
        if (!allowed.has(element.tagName))
          element.replaceWith(element.textContent ?? '');
        else
          for (const attribute of [...element.attributes])
            if (attribute.name !== 'href')
              element.removeAttribute(attribute.name);
      }
      return template.innerHTML;
    };
    const warnings: string[] = [];
    const onWarning = (m: string) => {
      warnings.push(m);
    };
    let render = createHtmlCells({ sanitizer, onWarning });
    const samples = [
      '<b>Bold</b> and <i>italic</i>',
      '<a href="https://example.com">safe link</a>',
      '<a href="javascript:alert(1)">unsafe link</a>',
      '<code>npm install</code><img src=x onerror=alert(1)>',
    ];
    const demo = mountGridDemo(target, {
      label: 'Snippets',
      data: Array.from({ length: 20 }, (_, i) => ({
        id: i,
        html: samples[i % 4]!,
      })),
      columns: [{ id: 'html', field: 'html', header: 'Snippet', width: 420 }],
      renderCell(host, row) {
        render(host, row.html);
        return true;
      },
    });
    const out = demo.code('Warnings');
    demo.toggle('Use sanitizer', true, (on) => {
      render = createHtmlCells(on ? { sanitizer, onWarning } : { onWarning });
      demo.view.refresh();
      queueMicrotask(() => (out.textContent = warnings.join('\n')));
    });
  },
} satisfies Example;
