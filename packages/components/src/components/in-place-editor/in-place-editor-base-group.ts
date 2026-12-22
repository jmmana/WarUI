import type { WarInPlaceEditor } from './war-in-place-editor.js';
import { inPlaceEditorText, inPlaceEditorEquals } from './in-place-editor-model.js';
import { EDITOR_GROUPS } from './in-place-editor-groups.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseMessages } from './in-place-editor-base-messages.js';

/** Form participation and group membership of the in-place editor. */
export abstract class InPlaceEditorBaseGroup extends InPlaceEditorBaseMessages {
  private formOwner: HTMLFormElement | null = null;


  private onFormData = (event: Event): void => {
    const data = (event as Event & { formData?: FormData }).formData;
    if (data) this.appendTo(data);
  };


  /**
   * Adds the value under `name` to form data.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-group.ts, in-place-editor-a06.test.ts.
   */
  appendTo(data: FormData): void {
    const host = getInPlaceEditorHost(this);
    if (host.name && !host.disabled)
      data.set(host.name, inPlaceEditorText(host.value));
  }


  /**
   * True when the saved value passes the rules.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a06.test.ts.
   */
  checkValidity(): boolean {
    const host = getInPlaceEditorHost(this);
    return host.validate(host.value).length === 0;
  }


  /**
   * Remembers density and truncation under `persist-key`.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a06.test.ts.
   */
  savePreferences(): void {
    const host = getInPlaceEditorHost(this);
    this.store({ density: this.density, truncate: host.truncate });
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a06.test.ts.
   */
  resetPreferences(): void {
    const host = getInPlaceEditorHost(this);
    this.store(null);
    this.density = 'comfortable';
    host.truncate = false;
  }


  /**
   * Adds an item to a list value without opening the editor.
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-a06.test.ts.
   */
  addItem(item: string): boolean {
    const host = getInPlaceEditorHost(this);
    const list = Array.isArray(host.value) ? [...(host.value as string[])] : [];
    if (host.maxItems !== undefined && list.length >= host.maxItems)
      return false;
    list.push(item);
    const previous = host.value;
    host.value = list;
    this.send('change', { value: list, previous });
    return true;
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: in-place-editor-base-save.ts, in-place-editor-a06.test.ts.
   */
  removeItem(index: number): void {
    const host = getInPlaceEditorHost(this);
    const list = Array.isArray(host.value) ? [...(host.value as string[])] : [];
    const previous = host.value;
    list.splice(index, 1);
    host.value = list;
    this.send('change', { value: list, previous });
  }


  /** Releases timers, requests and group membership. @exception default-path */
  destroy(): void {
    const host = getInPlaceEditorHost(this);
    host.abort?.abort();
    this.cancelLater('autosave');
    this.cancelLater('lookup');
    for (const stop of host.cleanups.splice(0)) stop();
  }


  private joinGroup(): void {
    const host = getInPlaceEditorHost(this);
    let set = EDITOR_GROUPS.get(host.group);
    if (!set) EDITOR_GROUPS.set(host.group, (set = new Set()));
    set.add(this as unknown as WarInPlaceEditor);
  }


  /** @exception default-path */
  private leaveGroup(): void {
    for (const [key, set] of EDITOR_GROUPS) {
      set.delete(this as unknown as WarInPlaceEditor);
      if (!set.size) EDITOR_GROUPS.delete(key);
    }
  }


  private get isEqual(): (a: unknown, b: unknown) => boolean {
    const host = getInPlaceEditorHost(this);
    return host.valueEquals ?? inPlaceEditorEquals;
  }
}
