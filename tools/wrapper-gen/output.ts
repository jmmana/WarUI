import { renderVue } from './vue.ts';
import { renderAngular } from './angular.ts';
import { format } from 'prettier';
import { type ElementModel } from './model.ts';
import { renderReact } from './react.ts';

function forTypeScript(element: ElementModel): ElementModel {
  if (!element.nativeModule) return element;
  return {
    ...element,
    properties: element.properties.map((property) => ({
      ...property,
      type: ['string', 'boolean', 'number'].includes(property.type)
        ? property.type
        : `NativeElement[${JSON.stringify(property.name)}]`,
    })),
    events: element.events.map((event) => ({
      ...event,
      type: `${element.eventMap}[${JSON.stringify(event.name)}]`,
    })),
  };
}

// Prettier can need a second pass on long generics: without a fixed point,
// `prettier --write` rewrites the generated files and they look stale.
async function formatStable(source: string): Promise<string> {
  let current = source;
  for (let pass = 0; pass < 4; pass++) {
    const next = await format(current, {
      parser: 'typescript',
      singleQuote: true,
    });
    if (next === current) break;
    current = next;
  }
  return current;
}

export async function reactOutput(element: ElementModel): Promise<string> {
  return formatStable(renderReact(forTypeScript(element)));
}

export function angularOutput(element: ElementModel): Promise<string> {
  return formatStable(renderAngular(forTypeScript(element)));
}

export function vueOutput(element: ElementModel): Promise<string> {
  return formatStable(renderVue(forTypeScript(element)));
}
