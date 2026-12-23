/** Shared data of the tests of the loading code that arrives on demand. */
import { WarCascadingSelect } from './war-cascading-select.js';

export const branch = [{ value: 'a', label: 'Branch A', isLeaf: false }];
export const kids = [{ value: 'a1', label: 'Child 1', isLeaf: true }];

/** Connects an element without awaiting `updateComplete`, which waits for code. */
export async function getMounted(
  props: Record<string, unknown>,
  options: readonly unknown[],
): Promise<WarCascadingSelect> {
  const element = new WarCascadingSelect();
  element.options = options;
  Object.assign(element, props);
  document.body.append(element);
  await new Promise((resolve) => setTimeout(resolve, 0));
  return element;
}
