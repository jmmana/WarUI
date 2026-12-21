import type { WarPivotGridFramework } from './pivot-dev-events.js';

const formatKebabCase = (s: string) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

const formatPascalCase = (s: string) =>
  s
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');


/** How a framework binds the event and the property of the grid. */
export function getAdapterBindings(
  framework: WarPivotGridFramework,
  event: string,
  prop: string,
): { event: string; prop: string; import: string } {
  const ev = formatKebabCase(event);
  switch (framework) {
    case 'react':
      return {
        event: 'on' + formatPascalCase(ev),
        prop,
        import: "import { WarPivotGrid } from '@warlockcode/warui-react';",
      };
    case 'angular':
      return {
        event: `(${prop === '' ? ev : 'war-' + ev})`,
        prop: `[${prop}]`,
        import:
          "import { WarPivotGridComponent } from '@warlockcode/warui-angular';",
      };
    case 'vue':
      return {
        event: `@war-${ev}`,
        prop: `:${formatKebabCase(prop)}`,
        import: "import { WarPivotGrid } from '@warlockcode/warui-vue';",
      };
    case 'svelte':
      return {
        event: `on:war-${ev}`,
        prop: `{${prop}}`,
        import: "import '@warlockcode/warui';",
      };
    default:
      return {
        event: `war-${ev}`,
        prop,
        import: "import '@warlockcode/warui';",
      };
  }
}


/** The framework-neutral quick start: a grid in a container. */
export function createPivotGrid(
  container: Element,
  options: Record<string, unknown> = {},
): HTMLElement & Record<string, unknown> {
  const el = container.ownerDocument.createElement(
    'war-pivot-grid',
  ) as unknown as HTMLElement & Record<string, unknown>;
  Object.assign(el, options);
  container.append(el);
  return el;
}


/** Svelte action: binds options and cleans up. */
export function createPivotGridAction(
  node: HTMLElement,
  options: Record<string, unknown>,
): { update(next: Record<string, unknown>): void; destroy(): void } {
  Object.assign(node, options);
  return {
    update: (next) => Object.assign(node, next),
    destroy: () => undefined,
  };
}


/** True when there is no DOM, as on the server. */
export const isServerEnvironment = (): boolean =>
  typeof document === 'undefined' || typeof customElements === 'undefined';


/** Registers the element under another tag name (custom element scoping). */
export function createPivotGridAlias(
  tag: string,
  ctor: CustomElementConstructor,
): boolean {
  if (typeof customElements === 'undefined' || customElements.get(tag))
    return false;
  customElements.define(tag, class extends ctor {});
  return true;
}
