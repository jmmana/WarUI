import { inPlaceEditorConvertUnit, inPlaceEditorText } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseValidation } from './in-place-editor-base-validation.js';

/** Tags, conversion, copy, bulk edit and focus of the in-place editor. */
export abstract class InPlaceEditorBaseActions extends InPlaceEditorBaseValidation {
  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-display.ts, in-place-editor-a02.test.ts.
   */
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


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-fields.ts, in-place-editor-a05.test.ts.
   */
  removeTag(index: number): void {
    const host = getInPlaceEditorHost(this);
    const list = [...(host.draft as string[])];
    list.splice(index, 1);
    this.setDraft(list);
  }


  /**
   * Converts a number with a unit to another unit.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a05.test.ts.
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


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-field-view.ts, in-place-editor-a05.test.ts.
   */
  setRevealed(show: boolean): void {
    const host = getInPlaceEditorHost(this);
    host.revealed = show;
    this.requestUpdate();
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-save.ts, war-in-place-editor.ts.
   */
  focusField(): void {
    (this.shadowRoot?.querySelector('.field') as HTMLElement | null)?.focus();
  }
}
