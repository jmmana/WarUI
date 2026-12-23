import { parseJsonAttr } from '../../components/button/button-layout.js';

/** Returns the attribute json. */
export function getAttributeJson<T>(element: Element, attr: string): T | undefined {
  const raw = element.getAttribute(attr)?.trim();
  if (!raw) return undefined;
  const json = parseJsonAttr(raw);
  if (json !== undefined) return json as T;
  return raw as unknown as T;
}
