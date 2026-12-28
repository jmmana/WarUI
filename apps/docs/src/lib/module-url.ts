/** Where the source of an example module can be read; the key is relative to `lib/`. */
export function getModuleUrl(module: string): string {
  return `https://github.com/jmmana/warui/blob/develop/apps/docs/src/${module.replace(/^\.\.\//, '')}`;
}
