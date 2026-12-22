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
   */
  appendTo(data: FormData): void {
    const host = getInPlaceEditorHost(this);
    if (host.name && !host.disabled)
      data.set(host.name, inPlaceEditorText(host.value));
  }


  /**
   * True when the saved value passes the rules.
   */
  checkValidity(): boolean {
    const host = getInPlaceEditorHost(this);
    return host.validate(host.value).length === 0;
  }


  /**
   * Remembers density and truncation under `persist-key`.
   */
  savePreferences(): void {
    const host = getInPlaceEditorHost(this);
    this.store({ density: this.density, truncate: host.truncate });
  }


  /** Forgets the stored density and truncation and restores the defaults. */
  resetPreferences(): void {
    const host = getInPlaceEditorHost(this);
    this.store(null);
    this.density = 'comfortable';
    host.truncate = false;
  }


  /**
   * Adds an item to a list value without opening the editor.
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


  /** Removes the value list item at that position and emits `change`. */
  removeItem(index: number): void {
    const host = getInPlaceEditorHost(this);
    const list = Array.isArray(host.value) ? [...(host.value as string[])] : [];
    const previous = host.value;
    list.splice(index, 1);
    host.value = list;
    this.send('change', { value: list, previous });
  }


  /** Releases timers, requests and group membership. */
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


  /** Removes the editor from every editor group. */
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
