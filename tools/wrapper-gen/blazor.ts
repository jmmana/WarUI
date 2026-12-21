import { buildBlazorContext } from './blazor-context.ts';
import { renderClassCode } from './blazor-class.ts';
import { currencyAmount } from './blazor-methods.ts';
import { renderRazor } from './blazor-razor.ts';
import { type ElementModel } from './model.ts';

/** Renders the .razor markup and the C# class of one element. */
export function renderBlazor(element: ElementModel): {
  razor: string;
  code: string;
} {
  const ctx = buildBlazorContext(element);
  const code = renderClassCode(ctx);
  return {
    razor: renderRazor(ctx),
    code: ctx.name === 'WarCurrencyInput' ? currencyAmount(code) : code,
  };
}
