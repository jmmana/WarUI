import { type WarSignaturePadPoint, strokeLength } from './signature-model.js';
import type { WarSignaturePadStylusAction } from './signature-extras.js';
import { getActionKey } from './signature-pad-values.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseReplay } from './signature-pad-base-replay.js';

/** Pointer drawing, erasing and stylus actions of the signature pad. */
export abstract class SignaturePadBaseDrawing extends SignaturePadBaseReplay {
  protected override get defaultKeys(): Record<string, string> {
    return {
      'Arrow keys': this.text('signatureKeyMove'),
      Space: this.text('signatureKeyPen'),
      'Ctrl+Z': this.text('signatureKeyUndo'),
      Delete: this.text('signatureClear'),
    };
  }


  /** Tells whether drawing is blocked by read-only, disabled or expired state. @exception default-path */
  private get locked(): boolean {
    const host = getSignaturePadHost(this);
    return (
      host.readonly ||
      host.effectivelyDisabled ||
      host.busy ||
      (Boolean(host.consent) && !host.consented)
    );
  }


  private at(event: PointerEvent): WarSignaturePadPoint {
    const host = getSignaturePadHost(this);
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const sx = host.padWidth / (box.width || host.padWidth);
    const sy = host.padHeight / (box.height || host.padHeight);
    return [
      Math.round((event.clientX - box.left) * sx * 10) / 10,
      Math.round((event.clientY - box.top) * sy * 10) / 10,
      event.pressure || 0.5,
      Math.round(performance.now() - host.started),
    ];
  }


  private erase(x: number, y: number): void {
    const host = getSignaturePadHost(this);
    const next = host.strokes.filter(
      (s) =>
        !s.points.some(
          ([px, py]) => Math.hypot(px - x, py - y) <= s.width / 2 + 8,
        ),
    );
    if (next.length !== host.strokes.length) host.commit(next);
  }


  private begin(point: WarSignaturePadPoint): void {
    const host = getSignaturePadHost(this);
    if (host.tool === 'eraser') {
      this.erase(point[0], point[1]);
      return;
    }
    const kind = host.tool === 'pen' ? undefined : host.tool;
    host.current = {
      color: host.penColor,
      width: host.lowVision ? Math.max(host.penWidth, 4) : host.penWidth,
      ...(kind ? { kind } : {}),
      ...(kind === 'text' ? { text: host.labelText || host.signer } : {}),
      points: [point],
    };
  }


  private finish(): void {
    const host = getSignaturePadHost(this);
    const stroke = host.current;
    host.current = null;
    host.pointer = null;
    host.drawing = false;
    host.touched = true;
    if (!stroke) return;
    const length = strokeLength(stroke);
    const dot = stroke.points.length === 1 || length === 0;
    if (
      stroke.kind !== 'text' &&
      (dot ? host.noDots : length < host.minStrokeLength)
    ) {
      this.requestUpdate();
      return;
    }
    this.count('strokes');
    host.commit([...host.strokes, stroke]);
    this.send('end', {
      points: stroke.points.length,
      pointerType: host.pointerType,
    });
    this.speak(this.text('signatureAdded'), 'verbose');
  }


  private stylusAct(
    action: Exclude<WarSignaturePadStylusAction, 'none'>,
    [x, y]: WarSignaturePadPoint,
  ): void {
    const host = getSignaturePadHost(this);
    if (this.locked) return;
    if (action === 'erase') this.erase(x, y);
    else if (action === 'undo') this.undo();
    else if (action === 'redo') this.redo();
    else host.requestClear();
    this.send('stylus', { action });
    this.speak(this.text(getActionKey(action)), 'verbose');
  }
}
