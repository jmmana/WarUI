/** What a form listens to: typing, leaving a field, new fields and shortcuts. */
import { handleEnterKey } from './form-enter-key.js';
import type { FormController } from './form-controller.js';
import type { FormFieldGroup } from './form-fields.js';
import { renderFormattedOnBlur } from './form-format.js';

/** The events that can mean a field changed. */
const CHANGE_EVENTS = [
  'input',
  'change',
  'war-input',
  'war-change',
  'war-value-change',
  // What an input method composed is read when it is done.
  'compositionend',
];

function handleFocusOut(form: FormController, event: FocusEvent): void {
  const group = form.getGroup(event);
  if (!group) return;
  // Moving between the radios or boxes of one field is not leaving it.
  const next = event.relatedTarget as Node | null;
  if (next && group.elements.some((element) => element.contains(next))) return;
  // The window lost focus: the field still has it.
  const active = form.host.ownerDocument.activeElement;
  if (!next && group.elements.includes(active as never)) return;
  form.watchers.typing.delete(group.path);
  form.syncValue(group, event.target as Element);
  renderFormattedOnBlur(form, group);
  form.setTouched(group.path, true);
  form.host.onBlur?.(group.path);
}

const bound = new WeakMap<Element, Set<string>>();

/**
 * Listens on the elements themselves for what does not reach the host: the
 * `changeEvent` and `blurEvent` of a rule, and events that stay in a shadow root.
 */
export function handleFieldEvents(
  form: FormController,
  group: FormFieldGroup,
): void {
  const rule = form.values.getRule(group.path);
  for (const element of group.elements) {
    const isOuter = form.outer.has(element);
    let own = bound.get(element);
    if (!own) bound.set(element, (own = new Set()));
    const listen = (type: string | undefined, run: () => void) => {
      if (!type || own.has(type)) return;
      own.add(type);
      element.addEventListener(type, () => queueMicrotask(run));
    };
    const read = () => {
      const now = form.groups.find((other) => other.elements.includes(element));
      if (now) form.syncValue(now, element);
    };
    const leave = () => {
      read();
      const now = form.getGroup({ composedPath: () => [element] } as never);
      if (now) form.setTouched(now.path, true);
    };
    listen(rule?.changeEvent, read);
    listen(rule?.blurEvent, leave);
    if (isOuter) {
      listen('change', read);
      listen('focusout', leave);
    }
  }
}

/** Starts listening; returns how to stop. */
export function createFormListeners(form: FormController): () => void {
  const { host } = form;
  const stops: (() => void)[] = [];
  const listen = (type: string, listener: (event: Event) => void) => {
    host.addEventListener(type, listener);
    stops.push(() => host.removeEventListener(type, listener));
  };
  // Reads after the field's own handlers have run, when its value is final.
  for (const type of CHANGE_EVENTS)
    listen(type, (event) => {
      const group = form.getGroup(event);
      const source = event
        .composedPath()
        .find((target) => group?.elements.includes(target as never)) as
        Element | undefined;
      // Text being composed by an input method is read when it is done.
      if (!group || (event as InputEvent).isComposing) return;
      queueMicrotask(() => {
        const isTyping = !type.endsWith('change');
        form.watchers.typing[isTyping ? 'add' : 'delete'](group.path);
        form.syncValue(group, source);
        if (!isTyping) form.watchers.commit();
      });
    });
  listen('focusout', (event) => handleFocusOut(form, event as FocusEvent));
  listen('keydown', (event) => {
    handleEnterKey(form, event as KeyboardEvent);
    form.extras.history.handleKey(event as KeyboardEvent);
  });
  const observer = new MutationObserver(() => form.scan());
  observer.observe(host, {
    childList: true,
    subtree: true,
    attributeFilter: ['name'],
  });
  stops.push(() => observer.disconnect());
  return () => {
    for (const stop of stops) stop();
  };
}
