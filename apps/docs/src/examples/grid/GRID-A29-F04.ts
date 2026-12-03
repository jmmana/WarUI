import {
  createGridCellTemplate,
  renderGridCellText,
  type GridCellTemplate,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const render = createGridCellTemplate({ tag: 'strong', bind: { field: 'status' } });
cell.append(render(cell.ownerDocument, row));`;
export default {
  featureId: 'GRID-A29-F04',
  title: 'Declarative cell templates',
  description:
    'Bind user-entered status text to a static descriptor or component.',
  expectedBehavior:
    'Bindings stay text. String templates display a configuration error.',
  controls: [
    {
      name: 'source',
      label: 'Template source',
      type: 'select',
      default: 'descriptor',
      options: [
        { label: 'Descriptor', value: 'descriptor' },
        { label: 'Component', value: 'component' },
        { label: 'String', value: 'string' },
      ],
    },
    {
      name: 'payload',
      label: 'Status value',
      type: 'text',
      default: '<b>Review</b>',
    },
    {
      name: 'attribute',
      label: 'Bind to title attribute',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    { kind: 'Method', name: 'createGridCellTemplate' },
    { kind: 'Type', name: 'GridCellTemplate' },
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
    const status = String(values.payload);
    let badge: HTMLElement;
    try {
      if (values.source === 'component') {
        badge = doc.createElement('strong');
        badge.setAttribute('role', 'status');
        if (values.attribute) {
          badge.title = status;
          renderGridCellText(badge, 'Review');
        } else renderGridCellText(badge, status);
      } else {
        const descriptor: GridCellTemplate =
          values.source === 'string'
            ? ('<strong>{{ status }}</strong>' as unknown as GridCellTemplate)
            : {
                tag: 'strong',
                attrs: {
                  role: 'status',
                  ...(values.attribute && { title: { field: 'status' } }),
                },
                styles: { color: '#354862' },
                bind: values.attribute ? 'Review' : { field: 'status' },
              };
        badge = createGridCellTemplate(descriptor)(doc, { status });
      }
    } catch (error) {
      const message = doc.createElement('p');
      message.setAttribute('role', 'alert');
      message.textContent =
        error instanceof Error ? error.message : 'Invalid cell template.';
      target.append(message);
      return;
    }
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Status templates';
    const header = doc.createElement('th');
    header.scope = 'col';
    header.textContent = 'Status';
    table.createTHead().insertRow().append(header);
    table.createTBody().insertRow().insertCell().append(badge);
    target.append(table);
  },
} satisfies Example;
