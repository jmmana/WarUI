import { resolveKeyAction, resolveCoarseStep, resolveFineStep, matchesWheelModifier, normalizeWheelDelta } from '../slider/slider-model.js';
import { moveThumb, toRawValue, positionOf, type WarRangeSliderRules } from './range-slider-model.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBasePointer } from './range-slider-base-pointer.js';

/** Keyboard, wheel and entry handling of the range slider. */
export abstract class WarRangeSliderBaseKeyboard extends WarRangeSliderBasePointer {
  private onKeyDown(event: KeyboardEvent, index: number): void {
    const host = getRangeSliderHost(this);
    if (event.key === 'Escape') {
      this.handleEscapeKey();
      return;
    }
    if (host.locked) return;
    if (
      this.allowRemove &&
      (event.key === 'Delete' || event.key === 'Backspace')
    ) {
      event.preventDefault();
      if (this.removeThumb(index)) this.focusThumb(host.active);
      return;
    }
    const action = resolveKeyAction(
      event.key,
      this.keymap,
      this.orientation === 'vertical',
      this.orientation === 'vertical' ? this.reverse : host.flipped,
    );
    if (!action) return;
    event.preventDefault();
    host.touch();
    const rules = host.rules;
    const steps = this.resolveKeySteps(event, rules);
    const at = host.points[index]!;
    const target = this.resolveKeyTarget(action, at, steps, rules);
    if (target === null) {
      if (action === 'reset') this.reset();
      return;
    }
    this.applyKeyTarget(event, action, index, target, steps.fine, rules);
  }
  private handleEscapeKey(): void {
    const host = getRangeSliderHost(this);
    if (host.dragging) {
      host.setPoints(host.dragging.from);
      host.dragging = null;
    }
    host.dismissed = true;
    this.popoverOpen = false;
    this.requestUpdate();
  }
  private resolveKeySteps(
    event: KeyboardEvent,
    rules: WarRangeSliderRules,
  ): { size: number; coarse: number; fine: number } {
    const host = getRangeSliderHost(this);
    const stops = host.stopList.length;
    const coarse = resolveCoarseStep(
      this.coarseStep,
      rules.step,
      rules.max - rules.min,
      stops,
    );
    const fine = resolveFineStep(this.fineStep, rules.step, this.type, stops);
    const size = event.shiftKey ? coarse : event.altKey ? fine : rules.step;
    return { size, coarse, fine };
  }
  private resolveKeyTarget(
    action: NonNullable<ReturnType<typeof resolveKeyAction>>,
    at: number,
    steps: { size: number; coarse: number },
    rules: WarRangeSliderRules,
  ): number | null {
    switch (action) {
      case 'increment':
        return at + steps.size;
      case 'decrement':
        return at - steps.size;
      case 'pageUp':
        return at + steps.coarse;
      case 'pageDown':
        return at - steps.coarse;
      case 'min':
        return rules.min;
      case 'max':
        return rules.max;
      default:
        return null;
    }
  }
  private applyKeyTarget(
    event: KeyboardEvent,
    action: string,
    index: number,
    target: number,
    fine: number,
    rules: WarRangeSliderRules,
  ): void {
    const host = getRangeSliderHost(this);
    host.send('input-start', host.detail(index, 'keyboard'));
    if (event.altKey) {
      // The fine step is allowed to leave the step grid.
      const exact = moveThumb(host.points, index, target, {
        ...rules,
        step: fine,
        precision: Math.max(rules.precision, 2),
      });
      host.active = exact.index;
      host.setPoints(exact.points);
      host.send('input', host.detail(exact.index, 'keyboard'));
    } else host.move(index, target, 'keyboard');
    host.send('keymap', { key: event.key, action });
    host.commit('keyboard');
    host.send('input-end', host.detail(host.active, 'keyboard'));
    void this.updateComplete.then(() => host.thumbs()[host.active]?.focus());
  }
  private onWheel(event: WheelEvent, index: number): void {
    const host = getRangeSliderHost(this);
    if (!this.wheel || host.locked) return;
    if (!matchesWheelModifier(event, this.wheelModifier)) return;
    const delta = normalizeWheelDelta(event, host.flipped);
    if (!delta) return;
    event.preventDefault();
    host.move(
      index,
      host.points[index]! + Math.sign(delta) * host.rules.step,
      'wheel',
    );
    host.commit('wheel');
  }
  private onEntry(event: Event, index: number): void {
    const host = getRangeSliderHost(this);
    const input = event.target as HTMLInputElement;
    const raw = host.stopList.length
      ? host.rawOf(input.value)
      : toRawValue(input.value, this.type);
    if (raw === null) {
      host.entry = host.text('rangeSliderInvalidInput');
      this.requestUpdate();
      return;
    }
    host.entry = '';
    host.touch();
    host.move(index, raw, 'input');
    host.commit('input');
    input.value = String(host.externalOf(host.points)[index] ?? '');
    this.requestUpdate();
  }
  private nudge(index: number, direction: number): void {
    const host = getRangeSliderHost(this);
    if (host.locked) return;
    host.touch();
    host.move(
      index,
      host.points[index]! + direction * host.rules.step,
      'button',
    );
    host.commit('button');
  }
  // ---- render --------------------------------------------------------------

  private thumbName(index: number): string {
    const host = getRangeSliderHost(this);
    const label = this.label || host.text('rangeSliderLabel');
    if (host.points.length > 2)
      return host.text('rangeSliderThumb', {
        label,
        index: index + 1,
        count: host.points.length,
      });
    if (host.single) return label;
    return host.text(index === 0 ? 'rangeSliderFrom' : 'rangeSliderTo', {
      label,
    });
  }
  private at(raw: number): number {
    const host = getRangeSliderHost(this);
    const { min, max } = host.shownBounds;
    return (
      positionOf(raw, min, max, this.scale, this.scaleExponent, this.scaleFn) *
      100
    );
  }
}
