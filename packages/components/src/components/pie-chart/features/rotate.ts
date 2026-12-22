import type { WarPieChart } from '../war-pie-chart.js';

interface Drag {
  start: number;
  from: number;
  moved: boolean;
}

const drags = new WeakMap<WarPieChart, Drag | null>();

function angleOf(host: WarPieChart, event: PointerEvent): number {
  const box = host.renderRoot.querySelector('svg')!.getBoundingClientRect();
  return (
    (Math.atan2(
      event.clientX - box.x - box.width / 2,
      box.y + box.height / 2 - event.clientY,
    ) *
      180) /
    Math.PI
  );
}

export function rotate(host: WarPieChart, degrees: number): void {
  host.rotation = Math.round(((degrees % 360) + 360) % 360);
  (
    host as unknown as { emit(name: string, detail: unknown): void }
  ).emit('rotate', { rotation: host.rotation });
}

export function down(host: WarPieChart, event: PointerEvent): void {
  if (!host.rotatable) return;
  drags.set(host, {
    start: angleOf(host, event),
    from: host.rotation,
    moved: false,
  });
}

export function move(host: WarPieChart, event: PointerEvent): void {
  const drag = drags.get(host);
  if (!drag || !(event.buttons & 1)) return;
  const turn = angleOf(host, event) - drag.start;
  if (Math.abs(turn) > 3) drag.moved = true;
  if (drag.moved) rotate(host, drag.from + turn);
}

export function up(host: WarPieChart, event: Event): void {
  // A drag must not also select the slice under the pointer.
  if (event.type === 'click' && drags.get(host)?.moved) event.stopPropagation();
  if (event.type === 'click') drags.set(host, null);
}

export function keys(host: WarPieChart, event: KeyboardEvent): void {
  if (!host.rotatable || (event.key !== '[' && event.key !== ']')) return;
  event.preventDefault();
  rotate(host, host.rotation + (event.key === ']' ? 15 : -15));
}

const listening = new WeakSet<WarPieChart>();

/** Listens for drags, clicks and bracket keys, once per chart. */
function setListeners(host: WarPieChart): void {
  if (listening.has(host)) return;
  listening.add(host);
  const listeners = { pointerdown: down, pointermove: move, click: up, keydown: keys };
  for (const [name, run] of Object.entries(listeners))
    host.renderRoot.addEventListener(name, (event) => run(host, event as never), true);
}

/** Sets up the listeners and the touch behaviour of a rotatable chart. */
export function apply(host: WarPieChart, node: SVGSVGElement): void {
  setListeners(host);
  node.style.touchAction = host.rotatable ? 'none' : '';
}
