import type { Example } from '../../lib/examples.js';
import {
  closeDocument,
  getDocuments,
  openDocument,
  type DockNode,
} from '@warlockcode/warui-core';

const source = `import { closeDocument, getDocuments, openDocument } from '@warlockcode/warui-core';

let layout = {
  type: 'split',
  orientation: 'horizontal',
  children: [
    { type: 'tabs', id: 'left', activePaneId: 'explorer',
      panes: [{ id: 'explorer', kind: 'tool', title: 'Explorer' }] },
    { type: 'documentArea', id: 'center', activePaneId: 'doc-2',
      panes: [
        { id: 'doc-1', kind: 'document', title: 'main.ts' },
        { id: 'doc-2', kind: 'document', title: 'readme.md' },
      ] },
  ],
};

layout = openDocument(layout, { id: 'doc-3', title: 'Untitled-3' });
layout = closeDocument(layout, 'doc-1');
console.log(getDocuments(layout));
`;

const initial: DockNode = {
  type: 'split',
  orientation: 'vertical',
  children: [
    {
      type: 'split',
      orientation: 'horizontal',
      children: [
        {
          type: 'tabs',
          id: 'left',
          activePaneId: 'explorer',
          panes: [
            { id: 'explorer', kind: 'tool', title: 'Explorer' },
            { id: 'outline', kind: 'tool', title: 'Outline' },
          ],
        },
        {
          type: 'documentArea',
          id: 'center',
          activePaneId: 'doc-2',
          panes: [
            { id: 'doc-1', kind: 'document', title: 'main.ts' },
            { id: 'doc-2', kind: 'document', title: 'readme.md' },
          ],
        },
      ],
    },
    {
      type: 'tabs',
      id: 'bottom',
      activePaneId: 'console',
      panes: [{ id: 'console', kind: 'tool', title: 'Console' }],
    },
  ],
};

export default {
  featureId: 'DOCK-A01-F04',
  title: 'Document area vs tool panes',
  description:
    'A central document area holds open documents while tool panes dock around it. Documents and tool panes have different default behaviours and can be read separately.',
  expectedBehavior:
    'Documents are drawn with a solid border and a Document badge and have a close button; tool panes use a dashed border and a Tool badge and cannot be closed. Opening a document appends and activates it; closing the active document activates its neighbour. The JSON readout lists documents only.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Node type',
      name: "type: 'documentArea'",
      description:
        'Central region holding panes of kind document, with an activePaneId.',
    },
    {
      kind: 'Property',
      name: 'kind',
      type: "'document' | 'tool'",
      description: 'Pane property that selects document or tool behaviour.',
    },
    {
      kind: 'Function',
      name: 'openDocument',
      type: '(root: DockNode, descriptor: DocumentDescriptor) => DockNode',
      description:
        'Adds a document to a document area and activates it. An open id is activated, not duplicated. Throws DockLayoutError if the id is a tool pane or no document area matches.',
    },
    {
      kind: 'Function',
      name: 'closeDocument',
      type: '(root: DockNode, paneId: string) => DockNode',
      description:
        'Closes a document and activates the next or previous one. Tool panes and unknown ids return the same root unchanged.',
    },
    {
      kind: 'Function',
      name: 'getDocuments',
      type: '(root: DockNode) => DockPane[]',
      description: 'Returns the open documents in document order.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    let layout: DockNode = initial;
    let counter = 3;

    const readout = doc.createElement('pre');
    readout.setAttribute('aria-label', 'Open documents (JSON)');
    const stage = doc.createElement('div');

    const draw = (): void => {
      stage.replaceChildren(render(layout));
      readout.textContent = JSON.stringify(getDocuments(layout), null, 2);
    };

    const render = (node: DockNode): HTMLElement => {
      const el = doc.createElement('div');
      el.dataset.nodeType = node.type;
      if (node.type === 'split') {
        el.style.cssText = `display:flex;gap:0.5rem;flex-direction:${
          node.orientation === 'vertical' ? 'column' : 'row'
        }`;
        for (const child of node.children ?? []) {
          const wrapper = render(child);
          wrapper.style.flex = '1';
          el.append(wrapper);
        }
        return el;
      }
      el.style.cssText = 'padding:0.5rem;min-inline-size:8rem';
      for (const pane of node.panes ?? []) {
        const isDocument = pane.kind === 'document';
        const item = doc.createElement('div');
        item.setAttribute('role', 'group');
        item.setAttribute('aria-label', pane.title ?? pane.id);
        item.dataset.kind = pane.kind;
        item.style.cssText = `border:2px ${
          isDocument ? 'solid' : 'dashed'
        } currentColor;padding:0.25rem;margin-block-end:0.25rem;${
          node.activePaneId === pane.id ? 'font-weight:bold' : ''
        }`;
        if (node.activePaneId === pane.id) {
          item.setAttribute('aria-current', 'true');
        }
        item.append(
          `${isDocument ? 'Document' : 'Tool'}: ${pane.title ?? pane.id} `,
        );
        if (isDocument) {
          const close = doc.createElement('button');
          close.type = 'button';
          close.textContent = 'Close';
          close.setAttribute('aria-label', `Close ${pane.title ?? pane.id}`);
          close.addEventListener('click', () => {
            layout = closeDocument(layout, pane.id);
            draw();
          });
          item.append(close);
        }
        el.append(item);
      }
      return el;
    };

    const open = doc.createElement('button');
    open.type = 'button';
    open.textContent = 'Open new document';
    open.addEventListener('click', () => {
      layout = openDocument(layout, {
        id: `doc-${counter}`,
        title: `Untitled-${counter}`,
      });
      counter += 1;
      draw();
    });

    draw();
    target.append(open, stage, readout);
  },
} satisfies Example;