import { duplicate, isThenable, tokens } from './select-create.js';
import { collectItems, type Item } from './select-model.js';
import type { WarSelectCloseDetail } from './select-types.js';
import { SelectQueryView } from './select-query-view.js';


/** Internal layer of `war-select`. */
export abstract class SelectQuery extends SelectQueryView {

  protected createFrom(raw: string, source: 'pointer' | 'keyboard'): void {
    const text = this.normalizeCreated?.(raw) ?? raw.trim();
    if (!text || this.locked || this.creating) return;
    const existing = duplicate(this.items, text, this.locale);
    if (existing) {
      if (!this.multiple) this.commit(existing.value, 'select', source);
      else if (!this.chosen(existing.value))
        this.toggleValues([existing.value], source);
      this.setQuery('');
      return;
    }
    if (text.length < this.minCreateLength)
      return this.say(this.text('tooShort', this.minCreateLength));
    if (this.maxCreateLength && text.length > this.maxCreateLength)
      return this.say(this.text('tooLong', this.maxCreateLength));
    if (this.maxSelected > 0 && this.multiple)
      if (this.working.length >= this.maxSelected)
        return this.say(this.text('maxReached', this.maxSelected));
    if (this.canCreate && !this.canCreate(text)) return;
    const rejected = this.createValidator?.(text);
    if (rejected) return this.say(rejected);
    const before = { text };
    let wanted = text;
    Object.defineProperty(before, 'setText', {
      value: (next: string) => (wanted = next),
    });
    if (!this.emit('before-create', before, { cancelable: true })) return;
    const { finish, fail } = this.createCreationHandlers(text, source);
    const make = (error: string | null | undefined) => {
      if (error) {
        this.creating = false;
        return this.say(error);
      }
      const option = this.createOption ? this.createOption(wanted) : wanted;
      if (!isThenable(option)) return finish(option);
      this.creating = true;
      void option.then(finish, fail);
    };
    this.notice = '';
    const checked = this.validateCreated?.(text);
    if (!isThenable(checked)) return make(checked);
    this.creating = true;
    void checked.then(make, fail);
  }


  /** Creates the failure and success handlers of a new option. */
  private createCreationHandlers(text: string, source: 'pointer' | 'keyboard') {
    const fail = () => {
      this.creating = false;
      this.say(this.text('createError', text));
    };
    const finish = (option: unknown) => {
      this.creating = false;
      const [item] = collectItems([option], this);
      if (!item) return;
      this.created = [...this.created, option];
      this.computeView();
      this.emit('create', { value: item.value, option });
      if (this.multiple) this.toggleValues([item.value], source);
      else {
        this.hide('select');
        this.commit(item.value, 'select', source);
      }
      this.setQuery('');
      this.announcement = this.text('created', item.label);
    };
    return { finish, fail };
  }

  /** Creates every complete token and keeps the unfinished rest. */
  protected onType(text: string, paste = false): void {
    const parts = this.creatable ? tokens(text, this.tokenSeparators) : [text];
    if (parts.length === 1 && !paste) return this.setQuery(text);
    const rest = paste ? '' : parts.pop()!;
    for (const part of parts) this.createFrom(part, 'keyboard');
    this.setQuery(rest);
  }


  /** Free text and create-on-blur take the query when the list is left. */
  protected takeQuery(reason: WarSelectCloseDetail['reason']): void {
    const text = this.typedQuery.trim();
    if (!text || !['outside', 'tab', 'blur', 'trigger'].includes(reason))
      return;
    if (this.freeText)
      this.commit(
        duplicate(this.items, text, this.locale)?.value ?? text,
        'select',
        'keyboard',
      );
    else if (this.creatable && this.createOnBlur)
      this.createFrom(text, 'keyboard');
  }


  protected page(step: 1 | -1): void {
    for (let i = 0; i < this.pageSize; i++)
      this.active = this.next(this.active, step, false);
  }


  protected textFor(item: Item): string {
    return item.label;
  }


  private foldTyped(text: string): string {
    const lower = text.toLocaleLowerCase(this.locale);
    return this.accentSensitive
      ? lower
      : lower.normalize('NFD').replace(/\p{M}/gu, '');
  }


  protected typeahead(char: string): void {
    clearTimeout(this.typedTimer);
    if (this.typeaheadTimeout <= 0) return;
    this.typedTimer = setTimeout(() => {
      this.typed = '';
      this.emit('typeahead', { buffer: '' });
    }, this.typeaheadTimeout);
    this.typed += this.foldTyped(char);
    this.emit('typeahead', { buffer: this.typed });
    // Repeating one character cycles through the options starting with it.
    const cycle = [...this.typed].every((c) => c === this.typed[0]);
    const query = cycle ? this.typed[0]! : this.typed;
    const from = this.shown
      ? this.active
      : this.view.findIndex((item) => this.isSame(item.value, this.getValue()));
    const start = cycle ? from + 1 : Math.max(from, 0);
    const count = this.view.length;
    for (let offset = 0; offset < count; offset++) {
      const index = (start + offset) % count;
      const item = this.view[index]!;
      const text = this.foldTyped(this.textFor(item));
      if (item.disabled || !text.startsWith(query)) continue;
      this.show();
      this.active = index;
      return;
    }
  }
}

