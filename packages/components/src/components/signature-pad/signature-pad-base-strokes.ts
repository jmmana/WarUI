import { type WarSignaturePadStroke, parseStrokes, strokeLength } from './signature-model.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseState } from './signature-pad-base-state.js';

/** Stroke list, history and clearing of the signature pad. */
export abstract class SignaturePadBaseStrokes extends SignaturePadBaseState {
  /**
   * The strokes drawn so far.
   * @exception sync-public-contract: public synchronous method or getter of war-signature-pad that returns or changes the strokes at once.
   */
  getStrokes(): WarSignaturePadStroke[] {
    const host = getSignaturePadHost(this);
    return structuredClone(host.strokes);
  }


  /**
   * Replaces the ink, for a stored signature.
   * @exception sync-public-contract: public synchronous method or getter of war-signature-pad that returns or changes the strokes at once.
   */
  setStrokes(strokes: readonly WarSignaturePadStroke[]): void {
    this.commit(parseStrokes(JSON.stringify(this.adapt(strokes, strokes))));
  }


  /**
   * Adds one stroke from code, with `[x, y, pressure?, time?]` points.
   * @exception sync-public-contract: public synchronous method or getter of war-signature-pad that returns or changes the strokes at once.
   */
  addStroke(
    points: readonly (readonly number[])[],
    style: Partial<Omit<WarSignaturePadStroke, 'points'>> = {},
  ): boolean {
    const host = getSignaturePadHost(this);
    const valid = points.filter(
      ([x, y]) => Number.isFinite(x) && Number.isFinite(y),
    );
    if (!valid.length) return false;
    this.commit([
      ...host.strokes,
      {
        color: host.penColor,
        width: host.penWidth,
        ...style,
        points: valid.map(([x, y, p = 0.5, t = 0], i) => [
          x!,
          y!,
          p,
          t || i * 16,
        ]),
      },
    ]);
    return true;
  }


  /**
   * @exception sync-public-contract: runs inside the public undo(), redo(), clear(), setStrokes() and addStroke().
   */
  private commit(next: WarSignaturePadStroke[], history = true): void {
    const host = getSignaturePadHost(this);
    if (history) {
      host.done.push(host.strokes);
      if (host.done.length > host.historyLimit) host.done.shift();
      host.undone = [];
    }
    host.strokes = next;
    host.dirty = true;
    host.accepted = false;
    host.loaded = next.length ? JSON.stringify(next) : '';
    host.value = host.loaded;
    this.store(host.loaded || null);
    this.remember(this.text('signatureStrokes', { count: next.length }));
    this.send('change', { strokes: next.length, empty: !next.length });
    this.requestUpdate();
  }


  /**
   * @exception sync-public-contract: public synchronous method or getter of war-signature-pad that returns or changes the strokes at once.
   */
  undo(): void {
    const host = getSignaturePadHost(this);
    const before = host.done.pop();
    if (!before) return;
    host.undone.push(host.strokes);
    this.commit(before, false);
  }


  /**
   * @exception sync-public-contract: public synchronous method or getter of war-signature-pad that returns or changes the strokes at once.
   */
  redo(): void {
    const host = getSignaturePadHost(this);
    const next = host.undone.pop();
    if (!next) return;
    host.done.push(host.strokes);
    this.commit(next, false);
  }


  /**
   * @exception sync-public-contract: public synchronous method or getter of war-signature-pad that returns or changes the strokes at once.
   */
  clear(): boolean {
    const host = getSignaturePadHost(this);
    if (host.readonly || host.effectivelyDisabled) return false;
    if (!this.send('clear', {}, true)) return false;
    host.uploaded = '';
    host.typedName = '';
    this.commit([]);
    this.speak(this.text('signatureCleared'), 'minimal');
    return true;
  }


  private requestClear(): void {
    const host = getSignaturePadHost(this);
    if (host.confirmClear && !host.confirming) {
      host.confirming = true;
      this.later('confirm', () => (host.confirming = false), 4000);
      return;
    }
    host.confirming = false;
    this.clear();
  }


  /**
   * Total drawn length in pad units.
   * @exception sync-public-contract: public synchronous method or getter of war-signature-pad that returns or changes the strokes at once.
   */
  get inkLength(): number {
    const host = getSignaturePadHost(this);
    return Math.round(host.strokes.reduce((n, s) => n + strokeLength(s), 0));
  }


  /** Tells whether there are no strokes, no upload and no typed name. @exception default-path */
  isEmpty(): boolean {
    const host = getSignaturePadHost(this);
    return !host.strokes.length && !host.uploaded && !host.typedName;
  }
}
