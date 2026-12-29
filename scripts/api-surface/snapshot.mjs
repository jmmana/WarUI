// Reads the public API of one component from its declared types and events.
// Experimental policy: a declaration tagged @experimental, and an event whose
// @fires description starts with "Experimental:", are left out of the snapshot.
import { existsSync } from 'node:fs';
import { join, sep } from 'node:path';
import ts from 'typescript';
import { findDefaults } from './defaults.mjs';
import { writeDetail } from './text.mjs';
import { describeMembers, describeTypes } from './types.mjs';

const LIFECYCLE = new Set(
  'constructor render update updated firstUpdated willUpdate shouldUpdate performUpdate scheduleUpdate getUpdateComplete createRenderRoot connectedCallback disconnectedCallback adoptedCallback attributeChangedCallback formResetCallback formDisabledCallback formStateRestoreCallback formAssociatedCallback'.split(
    ' ',
  ),
);

function createProgram(root, entries) {
  const source = (name) => join(root, 'packages', name, 'src');
  return ts.createProgram(entries, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    types: [],
    baseUrl: undefined,
    paths: {
      '@warlockcode/warui-core': [join(source('core'), 'index.ts')],
      '@warlockcode/warui-core/*': [join(source('core'), '*')],
      '@warlockcode/warui-themes': [join(source('themes'), 'index.ts')],
    },
  });
}

/** The events of the `@fires` tags, with the type of their detail. */
function findEvents(declaration) {
  return ts
    .getJSDocTags(declaration)
    .filter((tag) => ['fires', 'event'].includes(tag.tagName.text))
    .flatMap((tag) => {
      const text = ts.getTextOfJSDocComment(tag.comment) ?? '';
      const found =
        /^(?:\{(?<type>.+?)\}\s*)?(?<name>[\w-]+)(?<rest>.*)$/s.exec(
          `${tag.typeExpression?.getText() ?? ''} ${text}`.trim(),
        );
      if (!found || /^\s*-?\s*Experimental:/.test(found.groups.rest)) return [];
      const type = found.groups.type ?? 'Event';
      const detail = /^CustomEvent<(.+)>$/s.exec(type)?.[1] ?? type;
      return [[found.groups.name, writeDetail(detail)]];
    });
}

function describeElement(program, checker, symbol, folder, uses) {
  const declaration = symbol.valueDeclaration;
  const tag = ts
    .getJSDocTags(declaration)
    .find((t) => ['element', 'tag', 'tagname'].includes(t.tagName.text));
  const comment = tag && ts.getTextOfJSDocComment(tag.comment);
  const owner = comment?.trim().split(/\s+/)[0] || symbol.name;
  const type = checker.getDeclaredTypeOfSymbol(symbol);
  const entries = describeMembers(checker, type, {
    owner,
    isPublic: (property, node) =>
      node.getSourceFile().fileName.startsWith(folder) &&
      !LIFECYCLE.has(property.name),
    defaults: findDefaults(program, type, folder),
    uses,
  });
  for (const [name, detail] of findEvents(declaration)) {
    // The detail is only text: the types it names are read by listeners.
    for (const [word] of detail.matchAll(/\b[A-Z]\w+/g))
      uses.set(word, (uses.get(word) ?? new Set()).add('output'));
    entries[`event:${owner}.${name}`] = {
      kind: 'event',
      type: [detail],
      optional: false,
      direction: 'output',
    };
  }
  return entries;
}

/**
 * The public API of the files a component exports: its element, its exported
 * classes (page objects too), its option types and, under `recipe:`, the saved
 * data types named in `recipes`.
 */
export function apiSnapshot({ root, component, recipes = [] }) {
  const folder = join(
    root,
    'packages/components/src/components',
    component,
    sep,
  );
  // A component with no public entry at all is new: everything in it is added.
  const entry = [`exports.ts`, `war-${component}.ts`]
    .map((name) => join(folder, name))
    .find(existsSync);
  if (!entry) return { component, entries: {} };
  const program = createProgram(root, [entry]);
  const checker = program.getTypeChecker();
  const file = program.getSourceFile(entry);
  const module = checker.getSymbolAtLocation(file);
  const exported = checker.getExportsOfModule(module).map((symbol) => ({
    name: symbol.name,
    symbol:
      symbol.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(symbol)
        : symbol,
  }));
  const entries = {};
  const uses = new Map();
  for (const { symbol } of exported)
    if (symbol.flags & ts.SymbolFlags.Class)
      Object.assign(
        entries,
        describeElement(program, checker, symbol, folder, uses),
      );
  Object.assign(entries, describeTypes(checker, exported, uses, recipes));
  const sorted = Object.keys(entries)
    .sort()
    .map((name) => [name, entries[name]]);
  return { component, entries: Object.fromEntries(sorted) };
}
