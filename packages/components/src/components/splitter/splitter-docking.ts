import type { SplitterHost } from './splitter-host.js';
import type { WarSplitter } from './war-splitter.js';

/** Executes dock for WarSplitter. */
export function dock(host: SplitterHost, key: number, target: number, zone: 'start' | 'end' | 'tab'): boolean {
  if (key === target || !host.items[key] || !host.items[target]) return false;
  host.floats.delete(key);
  let done: boolean;
  if (zone === 'tab') {
    host.checkpoint();
    const group = host.stacks.find((g) => g.includes(target)) ?? [target];
    if (!host.stacks.includes(group)) host.stacks.push(group);
    for (const other of host.stacks)
      if (other !== group && other.includes(key))
        other.splice(other.indexOf(key), 1);
    if (!group.includes(key)) group.push(key);
    done = host.setLayout({
      hidden: [
        ...[...host.closed].filter((k) => !group.includes(k)),
        ...group.filter((k) => k !== target),
      ],
    });
  } else {
    host.leaveStack(key);
    const rest = host.order.filter((k) => k !== key);
    const to = rest.indexOf(target) + (zone === 'end' ? 1 : 0);
    host.checkpoint();
    const order = [...rest];
    order.splice(to, 0, key);
    done = host.setLayout({
      order,
      hidden: [...host.closed].filter((k) => k !== key),
    });
  }
  if (done) {
    host.send('dock', { pane: key, target, zone, order: [...host.order] });
    host.speak(
      host.text('splitterDocked', {
        name: host.paneName(key),
        target: host.paneName(target),
      }),
    );
  }
  host.requestUpdate();
  return done;
}

/** Executes leaveStack for WarSplitter. */
export function leaveStack(host: SplitterHost, key: number): void {
  for (const group of host.stacks) {
    const at = group.indexOf(key);
    if (at >= 0) group.splice(at, 1);
  }
  host.stacks = host.stacks.filter((group) => group.length > 1);
}

/** Executes activateTab for WarSplitter. */
export function activateTab(host: SplitterHost, key: number): boolean {
  const group = host.stacks.find((g) => g.includes(key));
  if (!group) return false;
  host.checkpoint();
  const done = host.setLayout({
    hidden: [
      ...[...host.closed].filter((k) => !group.includes(k)),
      ...group.filter((k) => k !== key),
    ],
  });
  host.requestUpdate();
  return done;
}

/** Computes floating for WarSplitter. */
export function floating(host: SplitterHost): { pane: number; x: number; y: number }[] {
  return [...host.floats].map(([pane, { x, y }]) => ({ pane, x, y }));
}

/** Executes float for WarSplitter. */
export function float(host: SplitterHost, key: number, x = 24, y = 24): boolean {
  if (!host.items[key] || host.floats.has(key)) return false;
  const at = host.order.indexOf(key);
  host.leaveStack(key);
  host.checkpoint();
  const done = host.setLayout({ hidden: [...host.closed, key] });
  if (!done) return false;
  host.floats.set(key, { x, y, at });
  host.floated = true;
  host.send('float', { pane: key, floating: true, x, y });
  host.speak(host.text('splitterFloated', { name: host.paneName(key) }));
  host.requestUpdate();
  return true;
}

/** Executes moveFloat for WarSplitter. */
export function moveFloat(host: SplitterHost, key: number, x: number, y: number): void {
  const pane = host.floats.get(key);
  if (!pane) return;
  pane.x = Math.max(0, x);
  pane.y = Math.max(0, y);
  host.send('float', { pane: key, floating: true, x: pane.x, y: pane.y });
  host.requestUpdate();
}

/** Executes unfloat for WarSplitter. */
export function unfloat(host: SplitterHost, key: number): boolean {
  const pane = host.floats.get(key);
  if (!pane) return false;
  host.floats.delete(key);
  host.checkpoint();
  const order = host.order.filter((k) => k !== key);
  order.splice(Math.min(pane.at, order.length), 0, key);
  const done = host.setLayout({
    order,
    hidden: [...host.closed].filter((k) => k !== key),
  });
  host.send('float', { pane: key, floating: false, x: pane.x, y: pane.y });
  host.speak(host.text('splitterDockedBack', { name: host.paneName(key) }));
  host.requestUpdate();
  return done;
}

/** Executes stackOf for WarSplitter. */
export function stackOf(host: SplitterHost, key: number): number[] {
  return host.stacks.find((g) => g.includes(key)) ?? [];
}

/** Executes stepPane for WarSplitter. */
export function stepPane(host: SplitterHost, key: number, by: number): void {
  const at = host.order.indexOf(key);
  host.movePane(at, at + by);
}
