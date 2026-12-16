import { expect, test } from 'vitest';
import { isFeatureDefault, type WarFeatures } from './base/features.js';
import * as warui from './index.js';

// happy-dom has no ElementInternals.
if (!('attachInternals' in HTMLElement.prototype))
  Object.defineProperty(HTMLElement.prototype, 'attachInternals', {
    value: () => ({ setFormValue() {}, setValidity() {} }),
  });

interface FeatureClass {
  new (): HTMLElement;
  features?: WarFeatures;
  elementProperties: Map<PropertyKey, unknown>;
}

/** Every exported component class that declares lazy features. */
const components = Object.entries(warui).filter(
  (entry): entry is [string, FeatureClass] =>
    typeof entry[1] === 'function' &&
    Boolean((entry[1] as { features?: unknown }).features),
);

test('at least one component declares lazy features', () => {
  expect(components.length).toBeGreaterThan(0);
});

test.each(components)(
  '%s: declared feature defaults equal a new element and name reactive properties',
  (_, Class) => {
    const el = new Class() as unknown as Record<string, unknown>;
    for (const [feature, { props }] of Object.entries(Class.features!)) {
      const names: readonly string[] = Array.isArray(props)
        ? (props as readonly string[])
        : Object.keys(props);
      for (const name of names)
        expect(
          Class.elementProperties.has(name),
          `${feature}: ${name} is not a reactive property`,
        ).toBe(true);
      if (Array.isArray(props)) continue;
      for (const [name, value] of Object.entries(props))
        expect(
          isFeatureDefault(el[name], value),
          `${feature}: default of ${name}`,
        ).toBe(true);
    }
  },
);
