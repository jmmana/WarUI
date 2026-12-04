import {
  createGridHtmlRenderer,
  createGridHtmlSanitizer,
  type GridCellRenderMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const render = createGridHtmlRenderer({ sanitizer: createGridHtmlSanitizer() });
render(cell, description, 'html');`;
const descriptions = [
  '<strong>New release</strong> with <em>updated examples</em>.',
  '<strong title="Product" onclick="">Catalog</strong><script>0</script>',
  '<span>Documentation</span><iframe></iframe>',
];
export default {
  featureId: 'GRID-A29-F03',
  title: 'Opt-in sanitized markup',
  description: 'Render allowed semantic tags in a rich description column.',
  expectedBehavior:
    'Markup renders only after sanitization. Without a sanitizer the cell shows literal text.',
  controls: [
    {
      name: 'mode',
      label: 'Render mode',
      type: 'select',
      default: 'html',
      options: [
        { label: 'Text', value: 'text' },
        { label: 'HTML', value: 'html' },
      ],
    },
    {
      name: 'sanitizer',
      label: 'Sanitizer',
      type: 'select',
      default: 'built-in',
      options: [
        { label: 'Built-in', value: 'built-in' },
        { label: 'Custom text-only', value: 'custom' },
        { label: 'None', value: 'none' },
      ],
    },
    { name: 'strong', label: 'Allow strong', type: 'checkbox', default: true },
    { name: 'em', label: 'Allow emphasis', type: 'checkbox', default: true },
    {
      name: 'before',
      label: 'Show original markup',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    { kind: 'Method', name: 'createGridHtmlRenderer' },
    { kind: 'Method', name: 'createGridHtmlSanitizer' },
    { kind: 'Property', name: 'onSanitized' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const factory =
      values.sanitizer === 'none'
        ? undefined
        : createGridHtmlSanitizer({
            allowedTags:
              values.sanitizer === 'custom'
                ? []
                : [
                    'span',
                    ...(values.strong ? ['strong'] : []),
                    ...(values.em ? ['em'] : []),
                  ],
          });
    let removedNodes = 0;
    let removedAttributes = 0;
    const render = createGridHtmlRenderer({
      ...(factory && { sanitizer: factory }),
      onSanitized(result) {
        removedNodes += result.removedNodes;
        removedAttributes += result.removedAttributes;
        status.textContent = `Removed ${removedNodes} elements and ${removedAttributes} attributes`;
      },
      onWarning(message) {
        console.warn(message);
        status.textContent = message;
      },
    });
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Product descriptions';
    const head = table.createTHead().insertRow();
    const header = doc.createElement('th');
    header.scope = 'col';
    header.textContent = 'Description';
    head.append(header);
    const body = table.createTBody();
    for (const description of descriptions) {
      render(
        body.insertRow().insertCell(),
        description,
        values.mode as GridCellRenderMode,
      );
    }
    target.append(table, status);
    if (values.before) {
      const pre = doc.createElement('pre');
      pre.textContent = descriptions.join('\n');
      target.append(pre);
    }
  },
} satisfies Example;
