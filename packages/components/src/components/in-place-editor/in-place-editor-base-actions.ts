import type { WarInPlaceEditor } from './war-in-place-editor.js';
import { inPlaceEditorConvertUnit, inPlaceEditorText } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseValidation } from './in-place-editor-base-validation.js';

/** Tags, conversion, copy, bulk edit and focus of the in-place editor. */
export abstract class InPlaceEditorBaseActions extends InPlaceEditorBaseValidation {
  addTag(tag: string): boolean {
    const host = getInPlaceEditorHost(this);
    const list = Array.isArray(host.draft) ? [...(host.draft as string[])] : [];
    const limit = host.type === 'list' ? host.maxItems : host.maxTags;
    if (!tag.trim() || (limit !== undefined && list.length >= limit))
      return false;
    if (host.type === 'tags' && list.includes(tag)) return false;
    list.push(tag.trim());
    this.setDraft(list);
    return true;
  }


  removeTag(index: number): void {
    const host = getInPlaceEditorHost(this);
    const list = [...(host.draft as string[])];
    list.splice(index, 1);
    this.setDraft(list);
  }


  /** Converts a number with a unit to another unit. */
  convertTo(unit: string, from = this.unit): number {
    const host = getInPlaceEditorHost(this);
    return inPlaceEditorConvertUnit(
      Number(host.value),
      from,
      unit,
      host.unitFactors,
    );
  }


  /** Copies a secret to the clipboard. */
  async copy(): Promise<boolean> {
    const host = getInPlaceEditorHost(this);
    try {
      await this.ownerDocument.defaultView?.navigator.clipboard.writeText(
        inPlaceEditorText(host.value ?? ''),
      );
      this.send('copy', {});
      return true;
    } catch {
      return false;
    }
  }


  setRevealed(show: boolean): void {
    const host = getInPlaceEditorHost(this);
    host.revealed = show;
    this.requestUpdate();
  }


  /** Applies the saved value to many editors at once. */
  bulkEdit(
    targets: Iterable<WarInPlaceEditor>,
    value: unknown = getInPlaceEditorHost(this).value,
  ): number {
    const host = getInPlaceEditorHost(this);
    let count = 0;
    for (const target of targets) {
      if ((target as unknown) !== this && target.editable) {
        target.value = value;
        count++;
      }
    }
    this.send('bulk', { count });
    return count;
  }


  focusField(): void {
    (this.shadowRoot?.querySelector('.field') as HTMLElement | null)?.focus();
  }
}
