import type * as Modes from './features/modes.js';
import { loadFeature } from '../../base/features.js';
import {
  defaultStylusButtons,
  stylusSlot,
  type WarSignaturePadStylusAction,
  isDoubleTap,
} from './signature-extras.js';
import { strokeLength } from './signature-model.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseAssist } from './signature-pad-base-assist.js';

/** Pointer and keyboard handlers, upload and typed mode of the signature pad. */
export abstract class SignaturePadBaseHandlers extends SignaturePadBaseAssist {
  /** Starts a stroke on pointer down. @exception default-path */
  private readonly down = (event: PointerEvent): void => {
    const host = getSignaturePadHost(this);
    if (host.locked || host.pointer !== null) return;
    if (host.penOnly && event.pointerType === 'touch') return;
    const map = { ...defaultStylusButtons, ...host.stylusButtons };
    const slot = host.noStylusButtons ? null : stylusSlot(event.button);
    const now = {
      x: event.clientX,
      y: event.clientY,
      at: performance.now(),
    };
    let action: WarSignaturePadStylusAction | null = slot ? map[slot] : null;
    if (!action && event.pointerType === 'pen' && map.double !== 'none') {
      if (isDoubleTap(host.lastPenTap, now)) {
        host.lastPenTap = null;
        // The first tap left a dot; the double tap is not a signature mark.
        const last = host.strokes.at(-1);
        if (last && strokeLength(last) === 0) this.undo();
        action = map.double;
      } else host.lastPenTap = now;
    }
    if (action) {
      event.preventDefault();
      if (action !== 'none') host.stylusAct(action, host.at(event));
      return;
    }
    if (!this.send('begin', { pointerType: event.pointerType }, true)) return;
    event.preventDefault();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    host.pointer = event.pointerId;
    host.pointerType = event.pointerType;
    host.started = performance.now();
    host.drawing = true;
    host.begin(host.at(event));
    this.requestUpdate();
  };


  private readonly move = (event: PointerEvent): void => {
    const host = getSignaturePadHost(this);
    if (event.pointerId !== host.pointer) return;
    const point = host.at(event);
    if (host.tool === 'eraser') host.erase(point[0], point[1]);
    host.current?.points.push(point);
    this.requestUpdate();
  };


  private readonly up = (event: PointerEvent): void => {
    const host = getSignaturePadHost(this);
    if (event.pointerId === host.pointer) host.finish();
  };


  private readonly key = (event: KeyboardEvent): void => {
    const host = getSignaturePadHost(this);
    if (event.ctrlKey || event.metaKey) {
      if (event.key.toLowerCase() !== 'z') return;
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (event.key === 'Delete') return host.requestClear();
    if (event.key === 'Escape' && host.expanded) {
      host.expanded = false;
      return;
    }
    if (host.locked) return;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const by = moves[event.key];
    const cursor = host.cursor ?? {
      x: host.padWidth / 4,
      y: host.padHeight / 2,
      down: false,
    };
    if (by) {
      event.preventDefault();
      const size = event.shiftKey ? 40 : 10;
      const x = Math.min(host.padWidth, Math.max(0, cursor.x + by[0] * size));
      const y = Math.min(host.padHeight, Math.max(0, cursor.y + by[1] * size));
      host.cursor = { ...cursor, x, y };
      host.current?.points.push([x, y, 0.5, host.current.points.length * 16]);
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      host.cursor = { ...cursor, down: !cursor.down };
      if (cursor.down) host.finish();
      else host.begin([cursor.x, cursor.y, 0.5, 0]);
    }
  };


  /** Uses a picture of a signature; it stays in the browser. */
  useImage(file: Blob): void {
    const apply = (feature: typeof Modes | undefined): void => {
      if (feature) feature.applyImage(getSignaturePadHost(this), file);
      else this.send('error', { message: 'war-signature-pad: the picture was not taken, its code could not be loaded.' });
    };
    const loaded = this.feature<typeof Modes>('modes');
    if (loaded) apply(loaded);
    else void loadFeature<typeof Modes>(this, 'modes').then(apply);
  }


  /**
   * @exception sync-public-contract: sets the value inside the public synchronous assist().
   */
  private type_(name: string): void {
    const host = getSignaturePadHost(this);
    host.typedName = name;
    host.value = name;
    host.dirty = true;
    this.send('change', { strokes: 0, empty: !name });
  }
}
