import { writeFile } from 'node:fs/promises';
import { renderDocsSpec } from './template.ts';

// Usage: node --experimental-strip-types tools/docs-spec/generate.ts <slug> <tag> <id:role:name>...
const [slug = '', tag = '', ...rest] = process.argv.slice(2);
const examples = rest.map((entry) => {
  const [id = '', role = '', ...name] = entry.split(':');
  return [id, role, name.join(':')] as const;
});
await writeFile(
  new URL(`../../e2e/docs-${slug}.spec.ts`, import.meta.url),
  renderDocsSpec({ slug, tag, examples }),
);
