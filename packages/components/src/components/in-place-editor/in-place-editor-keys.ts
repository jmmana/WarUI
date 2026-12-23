/** Keyboard and blur of the edit field; loaded with the editing state. */
import type { InPlaceEditorHost } from './in-place-editor-host.js';

/** Saves, cancels or adds a tag for a key pressed in the field. */
export function handleFieldKey(host: InPlaceEditorHost, event: KeyboardEvent): void {
  const combo = (event.ctrlKey || event.metaKey ? 'Mod+' : '') + event.key;
  const multi = host.type === 'textarea' || host.type === 'richtext';
  const keys = multi
    ? host.saveKeys.filter((k) => k !== 'Enter')
    : host.saveKeys;
  if (keys.includes(combo) || (multi && combo === 'Mod+Enter')) {
    event.preventDefault();
    void host.save();
  } else if (host.cellMode && event.key === 'Tab') {
    void host.save();
  } else if (host.cancelKeys.includes(event.key)) {
    event.preventDefault();
    host.cancel();
  } else if (
    host.type === 'tags' &&
    (event.key === ',' || event.key === 'Enter')
  ) {
    const input = event.target as HTMLInputElement;
    if (input.value.trim()) {
      event.preventDefault();
      host.addTag(input.value);
      input.value = '';
    }
  } else if (combo === 'Mod+z' && !host.editing) {
    host.undo();
  }
  host.send('keydown', { key: event.key });
}

/** Saves or cancels when the focus leaves the field, as `onBlur` says. */
export function handleBlurOut(host: InPlaceEditorHost, event: FocusEvent): void {
  if (!host.editing || host.showButtons) return;
  const next = event.relatedTarget as Node | null;
  if (next && host.shadowRoot?.contains(next)) return;
  if (host.onBlur === 'save') void host.save();
  else if (host.onBlur === 'cancel') host.cancel();
  if (host.validateOn === 'blur') host.validate();
}
