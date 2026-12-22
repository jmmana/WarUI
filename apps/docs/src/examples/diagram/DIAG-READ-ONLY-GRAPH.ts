import type { DiagramNode } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const AGENTS = [
  { id: 'lead', name: 'Ana', role: 'Lead', x: 0, y: 90 },
  { id: 'analyst', name: 'Ben', role: 'Analyst', x: 280, y: 0 },
  { id: 'writer', name: 'Cleo', role: 'Writer', x: 280, y: 180 },
  { id: 'review', name: 'Dan', role: 'Reviewer', x: 560, y: 90 },
];

const nodes: DiagramNode[] = AGENTS.map((agent) => ({
  id: agent.id,
  type: 'agent',
  x: agent.x,
  y: agent.y,
  width: 170,
  height: 72,
  data: { label: `${agent.name}, ${agent.role}` },
  ports: (['top', 'right', 'bottom', 'left'] as const).map((side) => ({ id: side, side, x: 0, y: 0 })),
}));

const edge = (id: string, from: string, fromSide: string, to: string, toSide: string, type: string, text: string) => ({
  id,
  type,
  cornerRadius: 12,
  source: { nodeId: from, portId: fromSide },
  target: { nodeId: to, portId: toSide },
  labels: [{ id: 'main', text }],
});

const edges = [
  edge('ask', 'lead', 'top', 'analyst', 'left', 'orthogonal', 'asks'),
  edge('brief', 'lead', 'bottom', 'writer', 'left', 'orthogonal', 'briefs'),
  edge('facts', 'analyst', 'right', 'review', 'top', 'bezier', 'facts'),
  edge('draft', 'writer', 'right', 'review', 'bottom', 'bezier', 'draft'),
];

const CSS = `
  .rog-card { display: flex; align-items: center; gap: 8px; padding: 0 10px; min-width: 0; border-radius: 8px;
    font: 13px/1.3 system-ui, sans-serif; background: var(--war-color-primary-container, #e7edff); color: var(--war-color-on-primary-container, #16213f); }
  .rog-face { position: relative; flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%;
    background: var(--war-color-primary, #3451b2); color: var(--war-color-on-primary, #fff); font-weight: 600; }
  .rog-card[data-speaking] .rog-face::after { content: ''; position: absolute; inset: -4px; border-radius: 50%;
    border: 2px solid var(--war-color-primary, #3451b2); animation: rog-pulse 1.4s ease-out infinite; }
  .rog-card strong { display: block; }
  .rog-label { padding: 2px 8px; border-radius: 999px; font: 12px system-ui, sans-serif; white-space: nowrap;
    border: 1px solid var(--war-color-border, #c9ced8); background: var(--war-color-surface, #fff); color: var(--war-color-on-surface, #1b1f27); }
  @keyframes rog-pulse { from { transform: scale(0.9); opacity: 1; } to { transform: scale(1.25); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .rog-card[data-speaking] .rog-face::after { animation: none; } }
`;

/** Creates an element with a class and text. */
function make(doc: Document, tag: string, className: string, text = ''): HTMLElement {
  const element = doc.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

export default createDiagramFeatureExample({
  featureId: 'DIAG-READ-ONLY-GRAPH',
  title: 'Read-only live graph with HTML nodes',
  description:
    'html-overlay draws light-DOM children inside nodes (slot="node:id"), on edges (slot="edge:id") and in corners (slot="panel-top-left"). With read-only, fit-on-load and animated edges it shows a live conversation.',
  expectedBehavior:
    'The graph is fitted on load. "Next message" moves the speaking pulse and the moving dash to another agent; pan, zoom, selection and focus stay. Nodes cannot be dragged.',
  controls: [
    { name: 'wheel', label: 'wheel-action', type: 'select', default: 'zoom', options: [
      { value: 'zoom', label: 'zoom' },
      { value: 'pan', label: 'pan' },
      { value: 'none', label: 'scroll the page' },
    ] },
    { name: 'minimap', label: 'Minimap', type: 'checkbox', default: false },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    element.setAttribute('aria-label', 'Agent conversation');
    element.toggleAttribute('read-only', true);
    element.toggleAttribute('html-overlay', true);
    element.toggleAttribute('fit-on-load', true);
    element.setAttribute('wheel-action', String(values.wheel ?? 'zoom'));
    element.setAttribute('toolbar', 'view');
    element.showScrollbars = false;
    element.showMinimap = values.minimap === true;
    Object.assign(element, { transformOptions: { ports: { visibility: 'always', connect: false } } });

    const cards = AGENTS.map((agent) => {
      const card = make(doc, 'div', 'rog-card');
      card.slot = `node:${agent.id}`;
      const text = make(doc, 'span', 'rog-text');
      text.append(make(doc, 'strong', '', agent.name), make(doc, 'span', 'rog-status', 'Waiting'));
      card.append(make(doc, 'span', 'rog-face', agent.name.slice(0, 1)), text);
      return card;
    });
    const labels = edges.map((item) => {
      const label = make(doc, 'span', 'rog-label', item.labels[0]!.text);
      label.slot = `edge:${item.id}`;
      return label;
    });
    const panel = make(doc, 'span', 'rog-label');
    panel.slot = 'panel-top-left';
    panel.setAttribute('role', 'status');
    element.append(...cards, ...labels, panel);

    let turn = 0;
    const show = (): void => {
      const active = edges[turn % edges.length]!;
      element.connectors = edges.map((item) => ({ ...item, data: { animated: item.id === active.id } }));
      cards.forEach((card, i) => {
        const speaking = AGENTS[i]!.id === active.source.nodeId;
        card.toggleAttribute('data-speaking', speaking);
        card.querySelector('.rog-status')!.textContent = speaking ? 'Speaking' : 'Waiting';
      });
      panel.textContent = `Message ${turn + 1}: ${active.labels[0]!.text}`;
    };
    element.nodes = nodes;
    show();

    const next = make(doc, 'button', '', 'Next message') as HTMLButtonElement;
    next.type = 'button';
    next.addEventListener('click', () => {
      turn += 1;
      show();
    });
    const style = make(doc, 'style', '', CSS);
    target.prepend(style);
    target.append(next);
  },
});
