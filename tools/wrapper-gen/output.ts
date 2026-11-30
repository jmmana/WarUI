import { renderVue } from './vue.ts';
import { renderAngular } from './angular.ts';
import { format } from 'prettier';
import { type ElementModel } from './model.ts';
import { renderReact } from './react.ts';

export async function reactOutput(element: ElementModel): Promise<string> {
  return format(renderReact(element), {
    parser: 'typescript',
    singleQuote: true,
  });
}

export function angularOutput(element: ElementModel): Promise<string> {
  return format(renderAngular(element), {
    parser: 'typescript',
    singleQuote: true,
  });
}

export function vueOutput(element: ElementModel): Promise<string> {
  return format(renderVue(element), {
    parser: 'typescript',
    singleQuote: true,
  });
}
