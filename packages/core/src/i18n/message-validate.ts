const pluralCategories = new Set([
  'zero',
  'one',
  'two',
  'few',
  'many',
  'other',
]);

/** Returns the problems of a message template; an empty list means it is valid. */
export function validateMessage(message: unknown): string[] {
  if (typeof message === 'string') {
    const open = message.split('{').length - 1;
    const close = message.split('}').length - 1;
    return open === close ? [] : ['Unbalanced braces'];
  }
  if (typeof message !== 'object' || message === null)
    return ['A message must be a string or a plural/select object'];
  const { type, argument, variants } = message as Record<string, unknown>;
  if (type !== 'plural' && type !== 'select') return ['Unknown message type'];
  const issues: string[] = [];
  if (typeof argument !== 'string' || !argument)
    issues.push('Missing argument name');
  if (typeof variants !== 'object' || variants === null)
    return [...issues, 'Missing variants'];
  if (!Object.hasOwn(variants, 'other')) issues.push('Missing "other" variant');
  for (const [name, variant] of Object.entries(variants)) {
    if (
      type === 'plural' &&
      !pluralCategories.has(name) &&
      !/^=\d+$/.test(name)
    )
      issues.push(`Unknown plural category "${name}"`);
    issues.push(...validateMessage(variant));
  }
  return issues;
}
