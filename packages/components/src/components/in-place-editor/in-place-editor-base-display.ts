import { inPlaceEditorText, inPlaceEditorMaskSecret, inPlaceEditorFormatDuration } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseActions } from './in-place-editor-base-actions.js';

/** Display text and input handling of the in-place editor. */
export abstract class InPlaceEditorBaseDisplay extends InPlaceEditorBaseActions {
  // Display -----------------------------------------------------------------------

  /** The text of the value when not editing. */
  get displayValue(): string {
    try {
      return this.computeDisplay();
    } catch (error) {
      this.fail(error);
      const message = error instanceof Error ? error.message : 'error';
      queueMicrotask(() => {
        this.error = message;
      });
      return '';
    }
  }


  /** The display text of list-like values, or undefined for other types. */
  private computeCollectionDisplay(value: unknown): string | undefined {
    const host = getInPlaceEditorHost(this);
    switch (host.type) {
      case 'tags':
      case 'list':
        return (value as string[]).join(', ');
      case 'select': {
        const values = Array.isArray(value)
          ? (value as string[])
          : [inPlaceEditorText(value)];
        return values
          .map((v) => host.options.find((o) => o.value === v)?.label ?? v)
          .join(', ');
      }
      case 'keyvalue':
        return Object.entries(value as Record<string, unknown>)
          .map(([k, v]) => `${k}: ${inPlaceEditorText(v)}`)
          .join('; ');
      case 'compound':
        return host.combine
          ? host.combine(value as Record<string, unknown>)
          : Object.values(value as Record<string, unknown>).join(' ');
      default:
        return undefined;
    }
  }

  /** Text shown for the value, through the template or formatter when given. */
  private computeDisplay(): string {
    const host = getInPlaceEditorHost(this);
    const value = host.value;
    if (host.displayTemplate) return host.displayTemplate(value);
    if (host.formatValue) return host.formatValue(value);
    if (value === null || value === undefined || value === '') return '';
    const collection = this.computeCollectionDisplay(value);
    if (collection !== undefined) return collection;
    switch (host.type) {
      case 'secret':
        return host.revealed
          ? inPlaceEditorText(value)
          : inPlaceEditorMaskSecret(inPlaceEditorText(value));
      case 'boolean':
      case 'switch':
        return value ? '✓' : '✗';
      case 'rating':
        return (
          '★'.repeat(Number(value)) + '☆'.repeat(Math.max(0, 5 - Number(value)))
        );
      case 'number':
        if (Number.isNaN(Number(value))) return this.msg('invalid');
        return this.format(Number(value));
      case 'date':
      case 'datetime':
        return this.format(new Date(inPlaceEditorText(value)));
      case 'duration':
        return inPlaceEditorFormatDuration(Number(value));
      case 'location': {
        const p = value as { lat: number; lng: number };
        return `${p.lat}, ${p.lng}`;
      }
      case 'richtext':
        return inPlaceEditorText(value).replace(/<[^>]+>/gu, '');
      default:
        return typeof value === 'string' ? value : this.format(value);
    }
  }


  override asText(): string[] {
    return [`${this.label}: ${this.displayValue || this.emptyLabel}`];
  }


  /** Text shown when there is no value. */
  private get emptyLabel(): string {
    const host = getInPlaceEditorHost(this);
    return host.emptyText || this.emptyContent || this.msg('empty');
  }


  /** Why editing is not possible, or an empty string. */
  get blockedReason(): string {
    const host = getInPlaceEditorHost(this);
    if (host.lockedBy) return this.msg('locked', { name: host.lockedBy });
    if (host.disabled || host.readOnly || !this.editable)
      return host.disabledReason || this.msg('disabled');
    return '';
  }


  // Events ------------------------------------------------------------------------

  private onDisplayClick(event: MouseEvent): void {
    const host = getInPlaceEditorHost(this);
    if ((event.target as HTMLElement).closest('a')) return;
    if (host.trigger === 'click' || (host.trigger === 'icon' && false))
      this.startEdit();
  }


  private onDisplayKey(event: KeyboardEvent): void {
    const host = getInPlaceEditorHost(this);
    if (event.key === 'Enter' || event.key === ' ') {
      if (host.trigger !== 'manual') {
        event.preventDefault();
        this.startEdit();
      }
    }
    if (event.key === 'F2') this.startEdit();
  }


  private keyCombo(event: KeyboardEvent): string {
    return (event.ctrlKey || event.metaKey ? 'Mod+' : '') + event.key;
  }


  private onFieldKey(event: KeyboardEvent): void {
    const host = getInPlaceEditorHost(this);
    const combo = this.keyCombo(event);
    const multi = host.type === 'textarea' || host.type === 'richtext';
    const keys = multi
      ? host.saveKeys.filter((k) => k !== 'Enter')
      : host.saveKeys;
    if (keys.includes(combo) || (multi && combo === 'Mod+Enter')) {
      event.preventDefault();
      void this.save();
    } else if (host.cellMode && event.key === 'Tab') {
      void this.save();
    } else if (host.cancelKeys.includes(event.key)) {
      event.preventDefault();
      this.cancel();
    } else if (
      host.type === 'tags' &&
      (event.key === ',' || event.key === 'Enter')
    ) {
      const input = event.target as HTMLInputElement;
      if (input.value.trim()) {
        event.preventDefault();
        this.addTag(input.value);
        input.value = '';
      }
    } else if (combo === 'Mod+z' && !host.editing) {
      this.undo();
    }
    this.send('keydown', { key: event.key });
  }


  private onBlurOut(event: FocusEvent): void {
    const host = getInPlaceEditorHost(this);
    if (!host.editing || host.showButtons) return;
    const next = event.relatedTarget as Node | null;
    if (next && this.shadowRoot?.contains(next)) return;
    if (host.onBlur === 'save') void this.save();
    else if (host.onBlur === 'cancel') this.cancel();
    if (host.validateOn === 'blur') this.validate();
  }


  /** Saves or cancels the edit on a press outside, as `onBlur` says. */
  private onOutside = (event: Event): void => {
    const host = getInPlaceEditorHost(this);
    if (!host.editing || host.showButtons) return;
    if (event.composedPath().includes(this)) return;
    if (host.onBlur === 'save') void this.save();
    else if (host.onBlur === 'cancel') this.cancel();
  };
}
