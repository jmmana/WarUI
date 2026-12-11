/** Table data of the C-family languages (CODEV-A07, CODEV-A25). */
import type { CFamily } from './lang-c.js';

const w = (s: string): string[] => s.split(/\s+/).filter(Boolean);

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

const javaTypes = w('boolean byte char double float int long short void var');
export const java: CFamily = {
  id: 'java',
  label: 'Java',
  aliases: [],
  keywords: w(
    'abstract assert class const enum extends final implements import instanceof interface native new package private protected public static strictfp super synchronized this throws transient volatile record sealed permits non-sealed var yield',
  ),
  control: w(
    'break case catch continue default do else finally for goto if return switch throw try while',
  ),
  types: javaTypes,
  constants: ['true', 'false', 'null'],
  typeLead: w('new instanceof extends implements throws class interface enum record'),
  declWords: w('class interface enum record package'),
  funcWords: [],
  modifiers: w('public private protected static final abstract synchronized native default'),
  doc: '/**',
  chars: true,
  raw3: true,
  attr: 'at',
  generics: true,
  suffix: /^[lLfFdD]$/,
};

const jsKeywords = w(
  'async await class const debugger delete export extends function get import in instanceof let new of set static super this typeof var void with yield',
);
const jsControl = w(
  'break case catch continue default do else finally for if return switch throw try while',
);
export const javascript: CFamily = {
  id: 'javascript',
  label: 'JavaScript',
  aliases: ['js', 'jsx', 'mjs', 'cjs', 'node'],
  keywords: jsKeywords,
  control: jsControl,
  types: [],
  constants: ['true', 'false', 'null', 'undefined', 'NaN', 'Infinity'],
  typeLead: ['new', 'extends', 'instanceof'],
  declWords: ['class'],
  funcWords: ['function'],
  modifiers: [],
  doc: '/**',
  singleQuoteString: true,
  backtick: 'template',
  regex: true,
  attr: 'at',
  suffix: /^n$/,
};

export const typescript: CFamily = {
  ...javascript,
  id: 'typescript',
  label: 'TypeScript',
  aliases: ['ts', 'tsx', 'mts', 'cts'],
  keywords: [
    ...jsKeywords,
    ...w(
      'abstract as declare enum implements interface keyof namespace override private protected public readonly satisfies type is infer module asserts unique',
    ),
  ],
  types: w(
    'any bigint boolean never number object string symbol unknown void',
  ),
  typeLead: w('new extends implements instanceof as satisfies : is keyof typeof'),
  declWords: w('class interface enum type namespace'),
  modifiers: w('public private protected readonly static abstract declare override'),
  generics: true,
};

export const go: CFamily = {
  id: 'go',
  label: 'Go',
  aliases: ['golang'],
  keywords: w(
    'chan const func interface map package range struct type var import go defer select',
  ),
  control: w(
    'break case continue default else fallthrough for goto if return switch',
  ),
  types: w(
    'bool byte complex64 complex128 error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 uintptr any',
  ),
  constants: ['true', 'false', 'nil', 'iota'],
  typeLead: [],
  declWords: w('type package'),
  funcWords: ['func'],
  modifiers: [],
  doc: null,
  chars: true,
  backtick: 'raw',
  suffix: /^i$/,
};

export const rust: CFamily = {
  id: 'rust',
  label: 'Rust',
  aliases: ['rs'],
  keywords: w(
    'as async await const crate dyn enum extern fn impl in let mod move mut pub ref self Self static struct super trait type unsafe use where union',
  ),
  control: w('break continue else for if loop match return while'),
  types: w(
    'bool char f32 f64 i8 i16 i32 i64 i128 isize str u8 u16 u32 u64 u128 usize',
  ),
  constants: ['true', 'false', 'None', 'Some', 'Ok', 'Err'],
  typeLead: w('impl for as dyn struct enum trait type :'),
  declWords: w('struct enum trait type mod union'),
  funcWords: ['fn'],
  modifiers: ['pub'],
  doc: '//!',
  nestedBlock: true,
  chars: true,
  lifetimes: true,
  macros: true,
  rustRaw: true,
  attr: 'rust',
  generics: true,
  suffix: /^(?:[iu](?:8|16|32|64|128|size)|f32|f64)$/,
};
