// Finds function bodies copied between files under packages/components/src.
// Each top-level function or method is reduced to its tokens (comments and whitespace
// dropped, local names renamed by first use), hashed, and identical hashes in different
// files are a duplicate. Existing duplicates sit in duplicates-baseline.json, which may only
// shrink: CI fails on a new duplicate AND on a baseline entry that is no longer duplicated
// (remove it with `node scripts/check-components.mjs --shrink-baseline`).
import { createHash } from 'node:crypto';
import ts from 'typescript';
import { defaultSrc, isSource, read, rel, walk } from './lib.mjs';

/** Minimum tokens in a body; below this the match is too small to be worth a shared helper. */
export const MIN_TOKENS = 70;

const isFn = (n) =>
  ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isFunctionExpression(n) ||
  ts.isArrowFunction(n) || ts.isConstructorDeclaration(n) || ts.isGetAccessor(n) || ts.isSetAccessor(n);

function tokens(node, sf) {
  const out = [];
  const names = new Map();
  const walkNode = (n) => {
    const kids = n.getChildren(sf);
    if (!kids.length) {
      const t = n.getText(sf);
      if (n.kind === ts.SyntaxKind.Identifier) {
        const p = n.parent;
        const member = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) ||
          (ts.isMethodDeclaration(p) && p.name === n) || (ts.isPropertySignature(p) && p.name === n) || ts.isTypeReferenceNode(p) ||
          ts.isQualifiedName(p) || ts.isShorthandPropertyAssignment(p);
        if (member || ['undefined', 'this', 'Array', 'Object', 'Math', 'Number', 'String', 'document', 'window'].includes(t)) out.push(t);
        else {
          if (!names.has(t)) names.set(t, `$${names.size}`);
          out.push(names.get(t));
        }
      } else out.push(t);
      return;
    }
    kids.forEach(walkNode);
  };
  walkNode(node);
  return out;
}

/** Returns [{ id, hash, tokens }] for the top-level functions of one file (`id` = file::name). */
export function functionsOf(text, fileName) {
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
  const found = [];
  const seen = new Map();
  const nameOf = (n, ctx) => {
    if (n.name) return ctx ? `${ctx}.${n.name.getText(sf)}` : n.name.getText(sf);
    if (ts.isConstructorDeclaration(n)) return `${ctx}.constructor`;
    const p = n.parent;
    if (p && ts.isVariableDeclaration(p)) return p.name.getText(sf);
    if (p && ts.isPropertyDeclaration(p)) return ctx ? `${ctx}.${p.name.getText(sf)}` : p.name.getText(sf);
    return `${ctx || 'anonymous'}#fn`;
  };
  const visit = (n, ctx) => {
    if (isFn(n) && n.body) {
      const toks = tokens(n.body, sf);
      if (toks.length >= MIN_TOKENS) {
        let id = nameOf(n, ctx);
        const k = seen.get(id) ?? 0;
        seen.set(id, k + 1);
        if (k) id += `#${k + 1}`;
        found.push({ id, tokens: toks.length, hash: createHash('sha1').update(toks.join(' ')).digest('hex').slice(0, 12) });
      }
      return; // nested closures are part of the outer function
    }
    if (ts.isClassDeclaration(n) || ts.isClassExpression(n)) {
      const name = n.name?.getText(sf) ?? 'class';
      n.members.forEach((m) => visit(m, name));
      return;
    }
    ts.forEachChild(n, (c) => visit(c, ctx));
  };
  visit(sf, '');
  return found;
}

/** Groups identical bodies found in at least two different files. { hash: { tokens, entries[] } } */
export function findDuplicates(srcDir = defaultSrc, files = walk(srcDir, isSource)) {
  const byHash = new Map();
  for (const f of files) {
    const file = rel(f, srcDir);
    for (const fn of functionsOf(read(f), f)) {
      const g = byHash.get(fn.hash) ?? { tokens: fn.tokens, entries: [] };
      g.entries.push(`${file}::${fn.id}`);
      byHash.set(fn.hash, g);
    }
  }
  const out = {};
  for (const [hash, g] of [...byHash].sort()) {
    if (new Set(g.entries.map((e) => e.split('::')[0])).size < 2) continue;
    out[hash] = { tokens: g.tokens, entries: g.entries.sort() };
  }
  return out;
}

/** Compares the current duplicates with the baseline: { added[], stale[] } (both must be empty). */
export function compareBaseline(current, baseline) {
  const added = [];
  const stale = [];
  for (const [hash, g] of Object.entries(current)) {
    const known = new Set(baseline[hash]?.entries ?? []);
    const fresh = g.entries.filter((e) => !known.has(e));
    if (fresh.length) added.push({ hash, tokens: g.tokens, entries: g.entries, fresh });
  }
  for (const [hash, g] of Object.entries(baseline)) {
    const now = new Set(current[hash]?.entries ?? []);
    const gone = g.entries.filter((e) => !now.has(e));
    if (gone.length) stale.push({ hash, gone });
  }
  return { added, stale };
}

/** The baseline after a shrink: only entries that are still duplicated. Never adds. */
export function shrink(current, baseline) {
  const out = {};
  for (const [hash, g] of Object.entries(baseline)) {
    const now = new Set(current[hash]?.entries ?? []);
    const entries = g.entries.filter((e) => now.has(e));
    if (new Set(entries.map((e) => e.split('::')[0])).size >= 2) out[hash] = { tokens: g.tokens, entries };
  }
  return out;
}
