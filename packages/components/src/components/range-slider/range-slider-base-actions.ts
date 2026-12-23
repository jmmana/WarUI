import { type WarRangeSliderInput, normalizePoints, type WarRangeSliderValue } from './range-slider-model.js';
import { BOUNDS_CACHE } from './range-slider-shared.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseChanges } from './range-slider-base-changes.js';

/** Public actions of the range slider: ranges, thumbs, history, zoom, submit and bounds loading. */
export abstract class WarRangeSliderBaseActions extends WarRangeSliderBaseChanges {
  /** Sets both ends from code. Invalid entries are ignored. */
  setRange(from: WarRangeSliderInput, to: WarRangeSliderInput): void {
    const host = getRangeSliderHost(this);
    const next = [from, to].map((v, i) =>
      v !== null && host.rawOf(v) === null
        ? (host.externalOf(host.points)[i] ?? null)
        : v,
    );
    host.applyValue(next, 'api');
  }
  /** Sets one thumb from code. */
  setThumb(index: number, value: WarRangeSliderInput): void {
    const host = getRangeSliderHost(this);
    const raw = host.rawOf(value);
    if (raw === null || host.points[index] === undefined) return;
    host.move(index, raw, 'api');
    host.commit('api');
  }
  /** Moves a thumb by a number of steps. */
  stepBy(index: number, steps: number): void {
    const host = getRangeSliderHost(this);
    const at = host.points[index];
    if (at === undefined) return;
    host.move(index, at + steps * host.rules.step, 'api');
    host.commit('api');
  }
  focusThumb(index: number): void {
    const host = getRangeSliderHost(this);
    void this.updateComplete.then(() => {
      const thumb = host.thumbs()[index];
      if (!thumb) return;
      thumb.focus();
      host.speak(
        `${host.thumbName(index)}: ${host.thumbText(index)}`,
        'normal',
      );
    });
  }
  override focus(options?: FocusOptions): void {
    const host = getRangeSliderHost(this);
    const thumbs = host.thumbs();
    (thumbs[host.active] ?? thumbs[0])?.focus(options);
  }
  addThumb(value: WarRangeSliderInput): boolean {
    const host = getRangeSliderHost(this);
    const raw = host.rawOf(value);
    if (host.single || raw === null || host.points.length >= this.maxThumbs)
      return false;
    const next = normalizePoints([...host.points, raw], host.rules);
    host.setPoints(next);
    host.finish('api');
    return true;
  }
  removeThumb(index: number): boolean {
    const host = getRangeSliderHost(this);
    if (host.points.length <= 2 || host.points[index] === undefined)
      return false;
    host.setPoints(host.points.filter((_, i) => i !== index));
    host.active = Math.max(0, index - 1);
    host.finish('api');
    return true;
  }
  /** Back to `defaultValue`, or the whole scale. */
  reset(): void {
    const host = getRangeSliderHost(this);
    host.applyValue(this.defaultValue, 'button');
    this.markPristine();
  }
  /** The whole scale. */
  clear(): void {
    const host = getRangeSliderHost(this);
    host.applyValue([], 'button');
  }
  undo(): boolean {
    const host = getRangeSliderHost(this);
    const back = host.undoStack.pop();
    if (!back) return false;
    host.redoStack.push([...host.points]);
    host.setPoints(back);
    host.committed = [...back];
    host.send('change', host.detail(host.active, 'api'));
    return true;
  }
  redo(): boolean {
    const host = getRangeSliderHost(this);
    const next = host.redoStack.pop();
    if (!next) return false;
    host.undoStack.push([...host.points]);
    host.setPoints(next);
    host.committed = [...next];
    host.send('change', host.detail(host.active, 'api'));
    return true;
  }
  /** Past committed ranges, oldest first. */
  get history(): readonly WarRangeSliderValue[] {
    const host = getRangeSliderHost(this);
    return host.undoStack.map((p) => host.externalOf(p));
  }
  /** Live data feed: applies at most once per `throttle` ms, not while paused. */
  stream(value: WarRangeSliderValue): void {
    const host = getRangeSliderHost(this);
    if (this.paused || host.dragging) return;
    const wait = this.throttle - (host.now() - host.streamLast);
    host.streamPending = value;
    const run = () => {
      host.streamLast = host.now();
      if (host.streamPending) this.value = host.streamPending;
      host.streamPending = null;
    };
    if (wait <= 0) run();
    else if (!host.timers.has('stream')) host.later('stream', run, wait);
  }
  /** Narrows the visible scale; `zoomOut()` shows everything again. */
  zoomTo(from: WarRangeSliderInput, to: WarRangeSliderInput): void {
    const host = getRangeSliderHost(this);
    const a = host.rawOf(from);
    const b = host.rawOf(to);
    if (a === null || b === null || a === b) return;
    host.view = [Math.min(a, b), Math.max(a, b)];
    this.requestUpdate();
    host.send('zoom', { view: host.view });
  }
  zoomOut(): void {
    const host = getRangeSliderHost(this);
    host.view = null;
    this.requestUpdate();
    host.send('zoom', { view: null });
  }
  /** Commits the pending range and awaits `submitHandler`, showing a busy state. */
  async submit(): Promise<void> {
    const host = getRangeSliderHost(this);
    if (this.busy) return;
    host.touchedFlag = true;
    if (!this.checkValidity()) return;
    host.finish('button');
    this.busy = true;
    try {
      host.send('submit', host.detail(host.active, 'button'));
      await this.submitHandler?.(host.externalOf(host.points));
      this.popoverOpen = false;
    } catch (error) {
      host.fail(error);
    } finally {
      this.busy = false;
    }
  }
  checkValidity(): boolean {
    const host = getRangeSliderHost(this);
    const errors = this.errors;
    if (!errors.length) return true;
    host.touchedFlag = true;
    host.send('invalid', { errors });
    this.requestUpdate();
    return false;
  }
  reportValidity(): boolean {
    const valid = this.checkValidity();
    if (!valid) this.focus();
    return valid;
  }
  private async load(): Promise<void> {
    const host = getRangeSliderHost(this);
    if (!this.loadBounds) return;
    const cached = this.boundsKey && BOUNDS_CACHE.get(this.boundsKey);
    try {
      let bounds = cached || null;
      if (!bounds) {
        this.loading = true;
        bounds = await this.loadBounds();
        if (this.boundsKey) BOUNDS_CACHE.set(this.boundsKey, bounds);
      }
      this.min = bounds.min;
      this.max = bounds.max;
      host.thrown = '';
      host.send('bounds', { ...bounds, cached: !!cached });
    } catch (error) {
      host.fail(error);
    } finally {
      this.loading = false;
    }
  }
}
