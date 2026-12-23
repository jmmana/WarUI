// Per-member weight estimate: minify each member's text, deflate it, scale to the file's share.
import { deflateRawSync } from 'node:zlib';
import { transformSync } from 'esbuild';
import {
  listClassMembers,
  listTopLevelItems,
  parseSource,
} from './ts-members.mjs';

/** Minifies a snippet of TypeScript and returns the deflated byte count (0 when it does not compile alone). */
export function measureSnippet(text, isClassMember) {
  const wrapped = isClassMember ? `class X{${text}}` : text;
  try {
    const { code } = transformSync(wrapped, {
      loader: 'ts',
      minify: true,
      target: 'es2022',
      define: { 'process.env.NODE_ENV': '"production"' },
    });
    return deflateRawSync(code, { level: 9 }).length;
  } catch {
    return 0;
  }
}

/** Lists the members and top-level items of one source file with their raw estimate. */
export function measureFileMembers(sourceText, fileName) {
  const sourceFile = parseSource(sourceText, fileName);
  const classItems = listClassMembers(sourceFile).map((member) => ({
    name: `${member.owner}.${member.name}`,
    kind: member.kind.replace(/Declaration$/, ''),
    weight: measureSnippet(member.text, true),
  }));
  const topItems = listTopLevelItems(sourceFile).map((item) => ({
    name: item.name,
    kind: item.kind,
    weight: measureSnippet(item.text, false),
  }));
  return [...classItems, ...topItems].filter((item) => item.weight > 0);
}

/** Scales raw weights so they add up to the file's gzip share. */
export function scaleToShare(items, shareBytes) {
  const total = items.reduce((sum, item) => sum + item.weight, 0) || 1;
  return items.map((item) => ({
    ...item,
    bytes: (item.weight / total) * shareBytes,
  }));
}
