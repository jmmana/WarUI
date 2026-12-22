import type { WarElement } from '../../base/war-element.js';

/** Property values set on an element before it was upgraded, kept until the defaults are in place. */
const PRE_UPGRADE_VALUES = new WeakMap<WarElement, Array<[string, unknown]>>();

/** Removes own property values set before the upgrade so the class defaults can be assigned. @exception default-path */
export function capturePreUpgradeProperties(element: WarElement): void {
  const values: Array<[string, unknown]> = [];
  const record = element as unknown as Record<string, unknown>;
  const table = (element.constructor as typeof WarElement).elementProperties;
  for (const key of table.keys()) {
    if (typeof key !== 'string') continue;
    if (Object.prototype.hasOwnProperty.call(element, key)) {
      values.push([key, record[key]]);
      delete record[key];
    }
  }
  PRE_UPGRADE_VALUES.set(element, values);
}

/** Re-applies the values captured by `capturePreUpgradeProperties` over the defaults. @exception default-path */
export function restorePreUpgradeProperties(element: WarElement): void {
  const record = element as unknown as Record<string, unknown>;
  for (const [key, value] of PRE_UPGRADE_VALUES.get(element) ?? []) {
    record[key] = value;
  }
  PRE_UPGRADE_VALUES.delete(element);
}
