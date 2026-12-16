import type { PropertyDeclaration } from 'lit';
import { getKebabName } from './get-kebab-name.js';

type Declaration = { -readonly [Key in keyof PropertyDeclaration]: PropertyDeclaration[Key] };

/**
 * Parses the compact property tokens that `tools/gen-manifests.mjs` writes, split by space:
 * `name:flags=attribute`. Flags: `B`/`N`/`O` the type, `r` reflect, `s` internal state, `x` no
 * attribute, `c<n>` converter n. The attribute is the kebab-case name unless `=attribute` says so.
 * @exception Core exception: the component core must decode its compact manifest at start-up (the manifest is what makes the first load lighter); it is the only eager manifest code.
 */
export function parseProps(
  tokens: string,
  converters: readonly unknown[],
): Record<string, PropertyDeclaration> {
  const props: Record<string, PropertyDeclaration> = {};
  for (const token of tokens.split(' ')) {
    const [head, attribute] = token.split('=') as [string, string?];
    const [name, flags = ''] = head.split(':') as [string, string?];
    const declaration: Declaration = {};
    if (flags.includes('s')) declaration.state = true;
    else
      declaration.attribute = flags.includes('x')
        ? false
        : (attribute ?? getKebabName(name));
    if (flags.includes('B')) declaration.type = Boolean;
    if (flags.includes('N')) declaration.type = Number;
    if (flags.includes('O')) declaration.type = Object;
    if (flags.includes('r')) declaration.reflect = true;
    const converter = /c(\d)/.exec(flags)?.[1];
    if (converter) declaration.converter = converters[+converter] as Declaration['converter'];
    props[name] = declaration;
  }
  return props;
}
