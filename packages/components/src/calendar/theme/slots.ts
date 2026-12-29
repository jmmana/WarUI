/** Named slots with class and style passthrough (F11). */
import { getPartState, type PartContext } from './parts.js';
import type { CalendarPartName, CalendarSlotName, CalendarSlotProps, CalendarSlots } from './theme-options.js';

/** Slot, the part that receives it and where its content goes. */
const PLACES: ReadonlyArray<readonly [CalendarSlotName, CalendarPartName, 'replace' | 'start' | 'end']> = [
  ['eventContent', 'event', 'replace'],
  ['dayCellHeader', 'day-cell', 'start'],
  ['toolbarStart', 'toolbar', 'start'],
  ['toolbarEnd', 'toolbar', 'end'],
  ['emptyState', 'empty-state', 'replace'],
];

const replaced = new WeakMap<Element, ChildNode[]>();

function handleRemove(root: HTMLElement): void {
  for (const wrapper of root.querySelectorAll('[data-war-slot-name]')) {
    const part = wrapper.parentElement!;
    wrapper.remove();
    const nodes = replaced.get(part);
    if (nodes) part.append(...nodes);
    replaced.delete(part);
  }
}

function renderSlot(part: HTMLElement, name: CalendarSlotName, content: Node | string, props: CalendarSlotProps[CalendarSlotName]): HTMLElement {
  const wrapper = part.ownerDocument.createElement('span');
  wrapper.dataset.warSlotName = name;
  if (props?.class) wrapper.className = props.class;
  wrapper.style.setProperty('overflow', 'var(--war-cal-slot-overflow, hidden)');
  wrapper.style.setProperty('max-inline-size', '100%');
  for (const [property, value] of Object.entries(props?.style ?? {})) wrapper.style.setProperty(property, value);
  wrapper.append(content);
  return wrapper;
}

/** Fills the slots; a slot that returns nothing leaves the built-in content. The part keeps its accessible name. */
export function applySlots(root: HTMLElement, slots: CalendarSlots, props: CalendarSlotProps, context: PartContext, tokens: () => Record<string, string>): void {
  handleRemove(root);
  let resolved: Record<string, string> | undefined;
  for (const [name, partName, place] of PLACES) {
    const render = slots[name];
    if (!render) continue;
    for (const part of root.querySelectorAll<HTMLElement>(`[data-part="${partName}"]`)) {
      let content: Node | string | null | undefined;
      try {
        content = render({ ...getPartState(part, partName, context), tokens: (resolved ??= tokens()) });
      } catch (error) {
        console.error(`WarCalendar: slot ${name} failed`, error);
      }
      if (content === null || content === undefined) continue;
      const wrapper = renderSlot(part, name, content, props[name]);
      if (place === 'replace') {
        replaced.set(part, [...part.childNodes]);
        part.replaceChildren(wrapper);
      } else if (place === 'start') part.prepend(wrapper);
      else part.append(wrapper);
    }
  }
}
