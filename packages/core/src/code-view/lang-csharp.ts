/** C# table data, apart from the other C-family languages so the built-in C# stays out of the lazy chunk. */
import type { CFamily } from './lang-c.js';

export const w = (s: string): string[] => s.split(/\s+/).filter(Boolean);

const csMods = w(
  'public private protected internal static readonly const abstract virtual override sealed async extern unsafe volatile new partial required file',
);

export const csharp: CFamily = {
  id: 'csharp',
  label: 'C#',
  aliases: ['cs', 'c#', 'c-sharp', 'dotnet'],
  keywords: w(
    'abstract as base class const delegate enum event explicit extern fixed implicit in interface internal is lock namespace new operator out override params private protected public readonly ref sealed sizeof stackalloc static struct this typeof unchecked unsafe using virtual volatile checked checked unmanaged',
  ),
  control: w(
    'break case catch continue default do else finally for foreach goto if return switch throw try while',
  ),
  types: w(
    'bool byte char decimal double float int long nint nuint object sbyte short string uint ulong ushort void',
  ),
  constants: ['true', 'false', 'null'],
  typeLead: w('new is as typeof sizeof class struct interface record where using :'),
  declWords: w('class struct interface enum record namespace delegate'),
  funcWords: [],
  modifiers: csMods,
  doc: '///',
  chars: true,
  verbatim: true,
  interpolated: true,
  raw3: true,
  preproc: true,
  attr: 'cs',
  generics: true,
  csharp: true,
  suffix: /^(?:[uU][lL]?|[lL][uU]?|[fFdDmM])$/,
};
