/**
 * Weight of each component entry (gzip of dist/components/<folder>/war-<folder>.js, bundled alone with React external).
 * Data: docs/progress/size.json, written by `pnpm size --json` and also shown in the README progress table.
 */
import sizes from '../../../../docs/progress/size.json';

const bytesByFolder = sizes as Record<string, number>;

/** "4.2 KB gzip" for an examples folder / page slug, undefined when the entry has not been measured. */
export const gzipLabel = (folder: string): string | undefined => {
  const bytes = bytesByFolder[folder];
  return bytes === undefined
    ? undefined
    : `${(bytes / 1024).toFixed(1)} KB gzip`;
};
