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

export async function reactOutput(element: ElementModel): Promise<string> {
  return format(renderReact(forTypeScript(element)), {
    parser: 'typescript',
    singleQuote: true,
  });
}

export function angularOutput(element: ElementModel): Promise<string> {
  return format(renderAngular(forTypeScript(element)), {
    parser: 'typescript',
    singleQuote: true,
  });
}

export function vueOutput(element: ElementModel): Promise<string> {
  return format(renderVue(forTypeScript(element)), {
    parser: 'typescript',
    singleQuote: true,
  });
}
