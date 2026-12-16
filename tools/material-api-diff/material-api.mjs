// Reads a Material Web element's public API from its custom-elements.json manifest.
import { existsSync, readFileSync } from 'node:fs';

const IGNORED = new Set([
  'styles',
  'connectedCallback',
  'disconnectedCallback',
  'attributeChangedCallback',
  'render',
  'firstUpdated',
  'updated',
  'willUpdate',
  'formAssociated',
  'shadowRootOptions',
  'renderOptions',
]);

/** Loads and indexes the manifest, or returns undefined when the folder has none. */
export function loadManifest(materialDir) {
  const file = `${materialDir}/custom-elements.json`;
  if (!existsSync(file)) return undefined;
  const modules = new Map();
  for (const mod of JSON.parse(readFileSync(file, 'utf8')).modules)
    modules.set(mod.path, mod);
  return modules;
}

/** Finds a class or mixin declaration by name inside a module. */
export function findDeclaration(modules, modulePath, name) {
  return modules.get(modulePath)?.declarations?.find((d) => d.name === name);
}

/** Finds the declaration of a custom element tag. */
export function findTag(modules, tagName) {
  for (const mod of modules.values())
    for (const declaration of mod.declarations ?? [])
      if (declaration.tagName === tagName) return declaration;
  return undefined;
}

/** Collects the declaration and everything it inherits or mixes in inside Material. */
export function collectChain(modules, declaration, chain = []) {
  chain.push(declaration);
  const parents = [declaration.superclass, ...(declaration.mixins ?? [])];
  for (const parent of parents) {
    if (!parent?.module || parent.package !== '@material/web') continue;
    const found = findDeclaration(modules, parent.module, parent.name);
    if (found && !chain.includes(found)) collectChain(modules, found, chain);
  }
  return chain;
}

/** Extracts the public API of a Material element by tag name. */
export function extractMaterialApi(modules, tagName) {
  const tag = findTag(modules, tagName);
  if (!tag) return undefined;
  const api = {
    properties: new Set(),
    methods: new Set(),
    events: new Set(),
    slots: new Set(),
    parts: new Set(),
  };
  for (const declaration of collectChain(modules, tag)) {
    for (const member of declaration.members ?? []) {
      if (
        member.static ||
        (member.privacy && member.privacy !== 'public') ||
        IGNORED.has(member.name)
      )
        continue;
      (member.kind === 'method' ? api.methods : api.properties).add(
        member.name,
      );
    }
    for (const attribute of declaration.attributes ?? [])
      api.properties.add(attribute.fieldName ?? attribute.name);
    for (const event of declaration.events ?? []) api.events.add(event.name);
    for (const slot of declaration.slots ?? [])
      api.slots.add(slot.name || 'default');
    for (const part of declaration.cssParts ?? []) api.parts.add(part.name);
  }
  return Object.fromEntries(
    Object.entries(api).map(([key, set]) => [key, [...set]]),
  );
}
