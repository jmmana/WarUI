import { act, createElement, createRef, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDiagram, type WarDiagramHandle, type WarDiagramProps } from './war-diagram.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const nodes = [
  { id: 'a', type: 'process', x: 0, y: 0, width: 100, height: 50, data: { label: 'A' } },
  { id: 'b', type: 'process', x: 200, y: 0, width: 100, height: 50, data: { label: 'B' } },
];
const edges = [{ id: 'e', source: { nodeId: 'a' }, target: { nodeId: 'b' } }];

let unmount = () => {};
afterEach(() => {
  unmount();
  unmount = () => {};
  document.body.replaceChildren();
});

function mount(initial: WarDiagramProps, strict = false) {
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const ref = createRef<WarDiagramHandle>();
  const render = (props: WarDiagramProps) => {
    const node = createElement(WarDiagram, { ...props, ref });
    act(() => root.render(strict ? createElement(StrictMode, null, node) : node));
  };
  render(initial);
  unmount = () => act(() => root.unmount());
  return { render, ref, host, root };
}
type Native = HTMLElement & {
  model: { nodes: unknown[]; connectors: unknown[] };
  updateComplete: Promise<boolean>;
  nodes: unknown;
  readOnly: boolean;
};
const el = (host: HTMLElement) => host.querySelector('war-diagram') as Native;

describe('React WarDiagram', () => {
  it('draws nodes and edges from props, with attributes forwarded', async () => {
    const { host } = mount({ nodes, edges, 'aria-label': 'Orders', className: 'x' });
    const diagram = el(host);
    await diagram.updateComplete;
    expect(diagram.model.nodes).toHaveLength(2);
    expect(diagram.model.connectors).toHaveLength(1);
    expect(diagram.getAttribute('aria-label')).toBe('Orders');
    expect(diagram.getAttribute('class')).toBe('x');
  });

  it('creates the element once and never re-creates it on re-render', () => {
    const { host, render } = mount({ nodes });
    const first = el(host);
    for (let i = 0; i < 20; i += 1) render({ nodes, 'aria-label': `n${i}` });
    expect(el(host)).toBe(first);
    expect(host.querySelectorAll('war-diagram')).toHaveLength(1);
  });

  it('under StrictMode leaves exactly one instance and one listener per event', () => {
    const onNodeSelect = vi.fn();
    const { host } = mount({ nodes, onNodeSelect }, true);
    expect(host.querySelectorAll('war-diagram')).toHaveLength(1);
    const diagram = el(host);
    act(() => {
      diagram.dispatchEvent(new CustomEvent('war-node-select', { detail: { id: 'a', ids: ['a'] } }));
    });
    expect(onNodeSelect).toHaveBeenCalledTimes(1);
  });

  it('copies only changed props; the same array identity is not set again', () => {
    const { host, render } = mount({ nodes });
    const diagram = el(host);
    const spy = vi.fn();
    let current = diagram.nodes;
    Object.defineProperty(diagram, 'nodes', { get: () => current, set: (v: unknown) => { spy(v); current = v; }, configurable: true });
    render({ nodes, layout: 'manual' });
    render({ nodes, layout: 'manual' });
    expect(spy).not.toHaveBeenCalled();
    const next = [...nodes, { id: 'c', type: 'process', x: 5, y: 5, width: 40, height: 40 }];
    render({ nodes: next, layout: 'manual' });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('a new callback identity every render neither re-subscribes nor duplicates events', () => {
    const calls: string[] = [];
    const { host, render } = mount({ nodes, onNodeSelect: () => calls.push('0') });
    const diagram = el(host);
    const add = vi.spyOn(diagram, 'addEventListener');
    const remove = vi.spyOn(diagram, 'removeEventListener');
    for (let i = 1; i <= 60; i += 1) render({ nodes, onNodeSelect: () => calls.push(String(i)) });
    expect(add).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
    act(() => {
      diagram.dispatchEvent(new CustomEvent('war-node-select', { detail: { id: 'a', ids: ['a'] } }));
    });
    expect(calls).toEqual(['60']);
  });

  it('onChange listens to war-change and other onXxx props to their war-* event', () => {
    const onChange = vi.fn();
    const onSelectionChange = vi.fn();
    const { host } = mount({ nodes, onChange, onSelectionChange });
    const diagram = el(host);
    act(() => {
      diagram.dispatchEvent(new CustomEvent('war-change', { detail: { type: 'node-move' } }));
      diagram.dispatchEvent(new CustomEvent('war-selection-change', { detail: { ids: [], connectorIds: [] } }));
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
  });

  it('the ref is a typed handle, null after unmount', () => {
    const { ref, host } = mount({ nodes });
    expect(ref.current).not.toBeNull();
    expect(ref.current!.getInstance()).toBe(el(host));
    const fit = vi.spyOn(el(host) as unknown as { fitView(): void }, 'fitView');
    ref.current!.fitView();
    expect(fit).toHaveBeenCalledTimes(1);
    unmount();
    unmount = () => {};
    expect(ref.current).toBeNull();
  });

  it('readOnly and layout props reach the element; focus is not stolen by updates', () => {
    const outside = document.body.appendChild(document.createElement('button'));
    const { host, render } = mount({ nodes, readOnly: false });
    outside.focus();
    render({ nodes, readOnly: true, layout: 'manual' });
    expect(el(host).readOnly).toBe(true);
    expect(document.activeElement).toBe(outside);
  });

  it('a string layout is passed as the attribute, an options object as the property', () => {
    const { host, render } = mount({ nodes, layout: 'grid' });
    expect(el(host).getAttribute('layout')).toBe('grid');
    render({ nodes, layout: { type: 'tree', autoRun: false } });
    expect((el(host) as unknown as { layout: unknown }).layout).toEqual({ type: 'tree', autoRun: false });
  });

  it('unmounting while a layout is pending does not throw', () => {
    const { render } = mount({ nodes, edges });
    render({ nodes, edges, layout: 'hierarchical' });
    unmount();
    unmount = () => {};
  });
});

describe('React WarDiagram content', () => {
  it('draws node, edge and panel content in slots and keeps unchanged nodes on an update', () => {
    const renderNode = (node: { id: string }) => createElement('b', null, node.id);
    const props = {
      nodes,
      edges,
      renderNode,
      renderEdgeLabel: () => 'asks',
      panels: { topLeft: 'Live' },
    };
    const { host, render } = mount(props);
    const slots = () => [...el(host).children].map((child) => child.getAttribute('slot'));
    expect(slots()).toEqual(['node:a', 'node:b', 'edge:e', 'panel-top-left']);
    expect((el(host) as unknown as { htmlOverlay: boolean }).htmlOverlay).toBe(true);
    const first = el(host).querySelector('[slot="node:b"]');
    render({ ...props, nodes: [nodes[1]!] });
    expect(el(host).querySelector('[slot="node:b"]')).toBe(first);
    expect(slots()).toEqual(['node:b', 'edge:e', 'panel-top-left']);
  });

  it('zooms within the limits and centres a point through the handle', () => {
    const { ref } = mount({ nodes });
    const element = ref.current!.getInstance()!;
    act(() => ref.current!.setCenter(100, 50, 2));
    const { x, y, width, height } = element.viewport;
    expect([x, y]).toEqual([width / 2 - 200, height / 2 - 100]);
    act(() => ref.current!.zoomTo(1000));
    expect(element.viewport.zoom).toBe(element.maxZoom);
  });
});
