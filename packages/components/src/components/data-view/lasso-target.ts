/** Which presses may start a drag: only those on real empty space of the item list. */
import { getScale } from './lasso-space.js';

/** Things inside the list that own their presses. */
const OWNED = [
  'a[href],button,input,select,textarea,label,summary,video,audio,slot,[slot]',
  '[contenteditable],[tabindex],[role="button"],[role="link"],[role="checkbox"]',
  '[role="rowheader"],[role="heading"],h1,h2,h3,h4,h5,h6,[data-war-row]',
  '[part~="group-header"],[part~="group-footer"],[part~="load-more"]',
  '[part~="load-more-end"],[part~="index-bar"]',
].join(',');

/** Returns whether a press is inside the box, not on its scrollbar or border. */
function isInsideClient(element: HTMLElement, event: MouseEvent): boolean {
  if (!element.clientWidth || !element.clientHeight) return true;
  const rect = element.getBoundingClientRect();
  const scale = getScale(element, rect);
  // `clientLeft` counts the scrollbar a right-to-left box puts on the left.
  const x = (event.clientX - rect.left) / scale.x - element.clientLeft;
  const y = (event.clientY - rect.top) / scale.y - element.clientTop;
  return (
    x >= 0 && x < element.clientWidth && y >= 0 && y < element.clientHeight
  );
}

/** Returns the item list a press may start a drag in, or nothing. */
export function getLassoItems(event: MouseEvent): HTMLElement | undefined {
  const path = event.composedPath().filter((node) => node instanceof Element);
  const at = path.findIndex((node) => node.matches('[part~="items"]'));
  if (at < 0 || path.slice(0, at).some((node) => node.matches(OWNED)))
    return undefined;
  const items = path[at] as HTMLElement;
  return isInsideClient(items, event) ? items : undefined;
}
