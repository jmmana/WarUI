import { WarMaskedInput } from '../war-masked-input.js';

/** Mounts a masked input with the given properties and waits for its first render. */
export async function mountMaskedInput(
  props: Partial<WarMaskedInput> = {},
): Promise<WarMaskedInput> {
  const element = new WarMaskedInput();
  Object.assign(element, { label: 'Field' }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
