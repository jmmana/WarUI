import { format } from 'prettier';
import { type ElementModel } from './model.ts';
import { renderReact } from './react.ts';

export async function reactOutput(element: ElementModel): Promise<string> {
  return format(renderReact(element), {
    parser: 'typescript',
    singleQuote: true,
  });
}
