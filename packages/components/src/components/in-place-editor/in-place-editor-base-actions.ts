import { inPlaceEditorConvertUnit, inPlaceEditorText } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseValidation } from './in-place-editor-base-validation.js';

/** Tags, conversion, copy, bulk edit and focus of the in-place editor. */
export abstract class InPlaceEditorBaseActions extends InPlaceEditorBaseValidation {
  /** Adds a tag or list item to the draft; false when empty, repeated or over the limit. */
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


  /** Removes the draft tag or list item at that position. */
  removeTag(index: number): void {
    const host = getInPlaceEditorHost(this);
    const list = [...(host.draft as string[])];
    list.splice(index, 1);
    this.setDraft(list);
  }


  /**
   * Converts a number with a unit to another unit.
   */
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


  /** Shows or hides the text of a secret field. */
  setRevealed(show: boolean): void {
    const host = getInPlaceEditorHost(this);
    host.revealed = show;
    this.requestUpdate();
  }


  /** Focuses the edit field. */
  focusField(): void {
    (this.shadowRoot?.querySelector('.field') as HTMLElement | null)?.focus();
  }
}
