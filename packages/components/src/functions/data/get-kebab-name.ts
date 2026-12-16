/**
 * Turns a camelCase name into its kebab-case form (`hostDir` -> `host-dir`).
 * @exception Core exception: the component core must decode its compact manifest at start-up (the manifest is what makes the first load lighter); it is the only eager manifest code.
 */
export function getKebabName(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());
}
