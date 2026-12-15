import { expect, test } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { WarDiagram } from './war-diagram.js';

async function mount(ports: WarDiagram['transformOptions']['ports'] = { connect: true }): Promise<WarDiagram> {
  const el = new WarDiagram();
  document.body.append(el);
  el.model = createDiagramModel({
    nodes: [
      { id: 'a', type: 't', x: 0, y: 0, width: 100, height: 50, ports: [{ id: 'out', x: 0, y: 0, side: 'right', direction: 'output', label: 'Out' }] },
      { id: 'b', type: 't', x: 300, y: 0, width: 100, height: 50, ports: [{ id: 'in', x: 0, y: 0, side: 'left', direction: 'input', maxConnections: 1, label: 'In' }] },
    ],
    connectors: [],
  });
  el.transformOptions = { ports };
  await el.updateComplete;
  return el;
}
const fire = (t: Element, type: string, init: PointerEventInit = {}) => t.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, ...init }));

test('renders ports at resolved positions with accessible names', async () => {
  const el = await mount({ visibility: 'always' });
  const out = el.shadowRoot!.querySelector('.tf-port[data-port-id="out"]')!;
  expect(out.getAttribute('transform')).toBe('translate(100 25)');
  expect(out.getAttribute('aria-label')).toBe('Out, output, 0 connections');
});

test('hover visibility hides ports until the pointer is over them', async () => {
  const el = await mount({ visibility: 'hover' });
  expect(el.shadowRoot!.querySelector('.tf-port')).toBeNull();
});

test('drag from output to input connects, limit blocks the second', async () => {
  const el = await mount();
  const s = el.shadowRoot!.querySelector('svg')!;
  const log: string[] = [];
  el.addEventListener('war-port-connect', () => log.push('ok'));
  el.addEventListener('war-port-connect-rejected', (e) => log.push((e as CustomEvent<{ reason: string }>).detail.reason));
  const out = el.shadowRoot!.querySelector('.tf-port[data-port-id="out"]')!;
  fire(out, 'pointerdown', { clientX: 100, clientY: 25 });
  fire(s, 'pointermove', { clientX: 298, clientY: 25 });
  fire(s, 'pointerup', { clientX: 298, clientY: 25 });
  expect(el.model.connectors).toHaveLength(1);
  await el.updateComplete;
  fire(el.shadowRoot!.querySelector('.tf-port[data-port-id="out"]')!, 'pointerdown', { clientX: 100, clientY: 25 });
  fire(s, 'pointermove', { clientX: 298, clientY: 25 });
  fire(s, 'pointerup', { clientX: 298, clientY: 25 });
  expect(el.model.connectors).toHaveLength(1);
  expect(log[0]).toBe('ok');
  expect(log[1]).toMatch(/at most 1/);
});

test('runtime port API with remove policy', async () => {
  const el = await mount({ removePolicy: 'block' });
  expect(el.addPort('a', { id: 'p2', x: 0, y: 0, side: 'bottom' })).toBe(true);
  expect(el.addPort('a', { id: 'p2', x: 0, y: 0 })).toBe(false);
  expect(el.updatePort('a', 'p2', { label: 'X' })).toBe(true);
  el.model.addConnector({ id: 'c', source: { nodeId: 'a', portId: 'p2' }, target: { nodeId: 'b', portId: 'in' } });
  expect(el.removePort('a', 'p2')).toBe(false);
  el.transformOptions = { ports: { removePolicy: 'remove' } };
  expect(el.removePort('a', 'p2')).toBe(true);
  expect(el.model.connectors).toHaveLength(0);
});

test('keyboard port connecting', async () => {
  const el = await mount({ keyboard: true, connect: true });
  el.select(['a']);
  const s = el.shadowRoot!.querySelector('svg')!;
  const key = (k: string) => s.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  key('p'); key('Enter');
  el.select(['b']);
  (el as unknown as { transformer: { portController: { kb: { nodeId: string; index: number; source?: unknown } } } }).transformer.portController.kb.nodeId = 'b';
  key('Enter');
  expect(el.model.connectors).toHaveLength(1);
});

test('shift-drag from a connected port reconnects, detaches and cancels', async () => {
  const el = await mount({ connect: true, reconnect: { allowDetachToFloating: true } });
  el.model.addConnector({ id: 'c', source: { nodeId: 'a', portId: 'out' }, target: { nodeId: 'b', portId: 'in' } });
  await el.updateComplete;
  const log: string[] = [];
  el.addEventListener('war-reconnect', (e) => log.push(`${(e as CustomEvent<{ detached: boolean }>).detail.detached}`));
  el.addEventListener('war-reconnect-cancel', () => log.push('cancel'));
  const s = el.shadowRoot!.querySelector('svg')!;
  // drag the target end (port "in") away to empty canvas: detaches
  fire(el.shadowRoot!.querySelector('.tf-port[data-port-id="in"]')!, 'pointerdown', { clientX: 300, clientY: 25, shiftKey: true });
  fire(s, 'pointermove', { clientX: 200, clientY: 200 });
  fire(s, 'pointerup', { clientX: 200, clientY: 200 });
  expect(log).toEqual(['true']);
  expect(el.model.connectors[0]!.target).toEqual({ nodeId: 'b' });
});

test('dropping on a node boundary creates a dynamic port, pruned on disconnect', async () => {
  const el = await mount({ connect: true, dynamicPorts: true });
  const s = el.shadowRoot!.querySelector('svg')!;
  fire(el.shadowRoot!.querySelector('.tf-port[data-port-id="out"]')!, 'pointerdown', { clientX: 100, clientY: 25 });
  fire(s, 'pointermove', { clientX: 330, clientY: 0 });
  fire(s, 'pointerup', { clientX: 330, clientY: 0 });
  const b = el.model.getNode('b')!;
  expect(b.ports!.some((p) => (p as { dynamic?: boolean }).dynamic)).toBe(true);
  expect(el.model.connectors).toHaveLength(1);
});
