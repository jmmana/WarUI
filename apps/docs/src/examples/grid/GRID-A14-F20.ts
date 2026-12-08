import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, {\n  rows: editRows().map((r) => ({ ...r, rating: 3 })),\n  fields: [\n    { field: 'name', header: 'Name' },\n    {\n      field: 'rating',\n      header: 'Rating (keys 1 to 5)',\n      format: (v) => '★'.repeat(Number(v)),\n      editor: ({ doc, value, label }) => {\n        const button = doc.createElement('button');\n        button.type = 'button';\n        button.className = 'wgd-btn';\n        button.setAttribute('aria-label', label);\n        let rating = Number(value);\n        const paint = () => (button.textContent = `${rating} of 5`);\n        button.addEventListener('keydown', (event) => {\n          if (/^[1-5]$/.test(event.key)) rating = Number(event.key);\n          paint();\n        });\n        paint();\n        return { element: button, read: () => ({ ok: true, value: rating }), focus: () => button.focus() };\n      },\n    },\n  ],\n});\ne.demo.button('Edit first rating', () => e.start('1', 'rating'));";

export default {
  featureId: 'GRID-A14-F20',
  title: 'Custom Editor Contract',
  description:
    'A public, framework-neutral interface for building custom editors: mount, focus, getValue, isPopup and destroy. Teams can plug in a color picker, a rating widget or a domain-specific input, and it works the same as the built-in editors.',
  expectedBehavior:
    'Custom editors open, commit and cancel in the same way as built-in editors. The rating editor accepts number keys from 1 to 5. Validation and dirty tracking apply automatically.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].editor: EditorFactory',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'EditorContext',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'editor.mount(el, ctx)',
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
    const e = mountEditDemo(target, {
      rows: editRows().map((r) => ({ ...r, rating: 3 })),
      fields: [
        { field: 'name', header: 'Name' },
        {
          field: 'rating',
          header: 'Rating (keys 1 to 5)',
          format: (v) => '★'.repeat(Number(v)),
          editor: ({ doc, value, label }) => {
            const button = doc.createElement('button');
            button.type = 'button';
            button.className = 'wgd-btn';
            button.setAttribute('aria-label', label);
            let rating = Number(value);
            const paint = () => (button.textContent = `${rating} of 5`);
            button.addEventListener('keydown', (event) => {
              if (/^[1-5]$/.test(event.key)) rating = Number(event.key);
              paint();
            });
            paint();
            return {
              element: button,
              read: () => ({ ok: true, value: rating }),
              focus: () => button.focus(),
            };
          },
        },
      ],
    });
    e.demo.button('Edit first rating', () => e.start('1', 'rating'));
  },
} satisfies Example;
