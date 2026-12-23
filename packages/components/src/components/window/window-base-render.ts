import { handleKeydown, run, trap } from './window-keyboard.js';
import { getWindowHost } from './window-host.js';
import { type WarWindowCommand } from './window-types.js';
import { type WarWindowBounds, type WarWindowZone, type WarWindowEdge } from './window-geometry.js';
import { others, zoneList, track, handleDragPointer, markDropTarget, glide, onGripPointer, onDragStart, onDragOver, onDragLeave, onDrop } from './window-drag.js';
import { reducedMotion } from './window-locale.js';
import { onFooterSlot } from './window-visibility.js';
import { firstUpdated, willUpdate, updated } from './window-lifecycle.js';
import { type PropertyValues } from 'lit';
import { button, controls, render } from './window-render.js';
import { WindowControlBase } from './window-base-control.js';

/** Holds the keyboard, drag and drop, update and render members of the window. */
export class WindowRenderBase extends WindowControlBase {
  protected readonly onKeydown = (event: KeyboardEvent): void => handleKeydown(getWindowHost(this), event);

  protected run(command: WarWindowCommand): void { run(getWindowHost(this), command); }

  protected trap(event: KeyboardEvent): void { trap(getWindowHost(this), event); }

  protected others(): WarWindowBounds[] { return others(getWindowHost(this)); }

  protected zoneList(): readonly WarWindowZone[] { return zoneList(getWindowHost(this)); }

  protected track(event: PointerEvent, move: (dx: number, dy: number, event: PointerEvent) => void, done: (event: PointerEvent) => void,): void { track(getWindowHost(this), event, move, done); }

  protected readonly onDragPointer = (event: PointerEvent): void => handleDragPointer(getWindowHost(this), event);

  protected dropContainer: Element | null = null;

  protected markDropTarget(x: number, y: number): void { markDropTarget(getWindowHost(this), x, y); }

  protected get reducedMotion(): boolean { return reducedMotion(getWindowHost(this)); }

  protected glide(vx: number, vy: number): void { glide(getWindowHost(this), vx, vy); }

  protected onGripPointer(edge: WarWindowEdge, event: PointerEvent): void { onGripPointer(getWindowHost(this), edge, event); }

  protected readonly onDragStart = (event: Event): void => onDragStart(getWindowHost(this), event);

  protected readonly onDragOver = (event: DragEvent): void => onDragOver(getWindowHost(this), event);

  protected readonly onDragLeave = (event: DragEvent): void => onDragLeave(getWindowHost(this), event);

  protected readonly onDrop = (event: DragEvent): void => onDrop(getWindowHost(this), event);

  protected readonly onFooterSlot = (event: Event): void => onFooterSlot(getWindowHost(this), event);

  protected override firstUpdated(): void { firstUpdated(getWindowHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getWindowHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getWindowHost(this), changed); }

  protected button(name: string, label: string, glyph: string, run: () => void) { return button(getWindowHost(this), name, label, glyph, run); }

  protected controls() { return controls(getWindowHost(this)); }

  override render() { return render(getWindowHost(this)); }
}
