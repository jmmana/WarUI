import type { WarSelectChangeDetail } from './select-types.js';
import { without, triState, add, toList } from './select-multi.js';
import type { Item } from './select-model.js';
import { SelectValueValidation } from './select-value-validation.js';


/** Internal layer of `war-select`. */
export abstract class SelectValue extends SelectValueValidation {

  protected setList(
    next: unknown[],
    reason: WarSelectChangeDetail['reason'],
    source: WarSelectChangeDetail['source'],
  ): void {
    if (!this.isSame(next, this.list)) this.commit(next, reason, source);
  }


  /** Applies a user's multiple choice, to the draft when confirmation is on. */
  protected pick(
    next: unknown[],
    reason: WarSelectChangeDetail['reason'],
    source: 'pointer' | 'keyboard',
  ): void {
    const before = this.working;
    this.notice = '';
    const allowed = this.constrain(next, before);
    if (!allowed) return;
    next = this.arrangeValues(allowed);
    const gone = without(before, next, this.equal);
    if (
      this.minSelected > 0 &&
      next.length < this.minSelected &&
      next.length < before.length
    ) {
      this.say(this.text('minReached', this.minSelected));
      return;
    }
    if (this.confirmSelection && this.shown) {
      this.draft = next;
      this.announcement = this.text('summary', next.length);
    } else this.setList(next, reason, source);
    this.remember(without(next, before, this.equal));
    if (reason === 'deselect' && !this.confirmSelection)
      for (const value of gone)
        this.removed(value, source === 'pointer' ? 'chip' : 'backspace');
    if (this.cap > 0 && next.length >= this.cap)
      this.say(this.text('maxReached', this.maxSelected));
  }


  protected toggleValues(
    values: unknown[],
    source: 'pointer' | 'keyboard',
  ): void {
    const current = this.working;
    if (triState(current, values, this.equal) === 'true')
      this.pick(
        without(current, this.removable(values), this.equal),
        'deselect',
        source,
      );
    else {
      const next = add(current, values, this.cap, this.equal);
      if (next.length === current.length)
        this.say(this.text('maxReached', this.maxSelected));
      else this.pick(next, 'select', source);
    }
  }


  /** Shift selects from the last toggled option to this one. */
  protected chooseMany(
    index: number,
    source: 'pointer' | 'keyboard',
    event?: MouseEvent | KeyboardEvent,
  ): void {
    const item = this.view[index]!;
    const from = this.view.findIndex((entry) =>
      this.equal(entry.value, this.anchor),
    );
    if (event?.shiftKey && from >= 0) {
      const values = this.view
        .slice(Math.min(from, index), Math.max(from, index) + 1)
        .filter((entry) => !entry.disabled && this.isOption(entry))
        .map((entry) => entry.value);
      this.pick(
        add(this.working, values, this.maxSelected, this.equal),
        'select',
        source,
      );
      return;
    }
    this.anchor = item.value;
    if (
      this.selectionBehavior === 'replace' &&
      source === 'pointer' &&
      !event?.ctrlKey &&
      !event?.metaKey
    )
      this.pick([item.value], 'select', source);
    else this.toggleValues([item.value], source);
  }


  protected removeTag(value: unknown, source: 'pointer' | 'keyboard'): void {
    if (this.locked || !this.removable([value]).length) return;
    const detail = { value, option: this.itemOf(value)?.option ?? null };
    this.guard('before-remove', detail, () =>
      this.pick(without(this.working, [value], this.equal), 'deselect', source),
    );
  }


  protected commit(
    next: unknown,
    reason: WarSelectChangeDetail['reason'],
    source: WarSelectChangeDetail['source'],
  ): void {
    const previousValue = this.getValue();
    const find = (value: unknown) =>
      this.items.find((item) => this.isSame(item.value, value));
    const nextItem = find(next);
    const detail: WarSelectChangeDetail = {
      value: next,
      previousValue,
      option: nextItem?.option ?? null,
      previousOption: this.selected?.option ?? null,
      reason,
      source,
      action: this.actionName,
    };
    const proceed = () => this.finishCommit(detail, nextItem);
    if (reason === 'reset') return proceed();
    this.guard('before-change', detail, proceed);
  }


  private finishCommit(
    detail: WarSelectChangeDetail,
    nextItem: Item | undefined,
  ): void {
    const { value: next, previousValue, source } = detail;
    if (this.multiple) {
      const values = toList(next);
      detail.added = without(values, toList(previousValue), this.equal);
      detail.removed = without(toList(previousValue), values, this.equal);
    }
    this.value = next;
    this.announcement = this.multiple
      ? this.text('summary', toList(next).length)
      : nextItem
        ? this.text('selected', nextItem.label)
        : this.text('cleared');
    if (source !== 'programmatic' && this.validateOn === 'change')
      this.reveal = true;
    this.emit('change', detail);
    if (!this.multiple && source !== 'programmatic' && nextItem)
      this.remember([next]);
  }


  protected userClear(source: 'pointer' | 'keyboard'): void {
    if (this.locked || this.empty) return;
    this.setValueFrom(this.cleared, source);
    this.focusTrigger();
  }


  protected setValueFrom(next: unknown, source: 'pointer' | 'keyboard'): void {
    if (!this.isSame(next, this.getValue())) this.commit(next, 'clear', source);
  }


  protected focusTrigger(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=trigger]')?.focus();
  }
}

