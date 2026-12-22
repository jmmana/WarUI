const ITEM_TYPES = ['slots', 'cssParts', 'cssProperties', 'attributes', 'members', 'events', 'cssStates'];

/** Tells whether a declaration is an internal split class (a class that is not an element). */
function isInternalClass(declaration) {
  return declaration.kind === 'class' && !declaration.tagName && !declaration.customElement;
}

/** Counts how many superclasses a class has, using the classes seen so far. */
function countAncestors(declaration, classesByName) {
  let count = 0;
  for (let parent = classesByName.get(declaration.superclass?.name); parent; count++) {
    parent = classesByName.get(parent.superclass?.name);
  }
  return count;
}

/** Keeps internal split classes small and the analyzer fast; elements stay identical. */
export function internalClassesPlugin() {
  const ownItemNames = new Map();
  const classesByName = new Map();
  const loadedModules = [];
  let analyzedModules = [];
  let sourceFileCount = 0;

  return {
    name: 'warui-internal-classes',
    initialize({ customElementsManifest }) {
      analyzedModules = customElementsManifest.modules;
    },
    collectPhase({ ts, node }) {
      if (node.kind === ts.SyntaxKind.SourceFile) sourceFileCount++;
    },
    moduleLinkPhase({ moduleDoc }) {
      loadedModules.push(moduleDoc);
      for (const declaration of moduleDoc.declarations ?? []) {
        if (declaration.kind !== 'class') continue;
        classesByName.set(declaration.name, declaration);
        if (!isInternalClass(declaration)) continue;
        ownItemNames.set(
          declaration.name,
          Object.fromEntries(
            ITEM_TYPES.map((type) => [type, new Set((declaration[type] ?? []).map(({ name }) => name))]),
          ),
        );
      }
      // The order only matters once every module is loaded.
      if (loadedModules.length < sourceFileCount) return;
      // Descendants first: ancestors then hold only their own items when a descendant copies them.
      // Modules with anonymous classes go last in original order: the analyzer resolves repeated names to the last one.
      const depthOf = (moduleDoc) =>
        (moduleDoc.declarations ?? []).some(({ name }) => name.startsWith('anonymous_'))
          ? -1
          : Math.max(0, ...(moduleDoc.declarations ?? []).map((item) => (item.kind === 'class' ? countAncestors(item, classesByName) : 0)));
      analyzedModules.splice(
        0,
        analyzedModules.length,
        ...loadedModules.map((item, index) => ({ item, index, depth: depthOf(item) })).sort((a, b) => b.depth - a.depth || a.index - b.index).map(({ item }) => item),
      );
    },
    packageLinkPhase({ customElementsManifest }) {
      customElementsManifest.modules.splice(0, customElementsManifest.modules.length, ...loadedModules);
      for (const module of loadedModules) {
        for (const declaration of module.declarations ?? []) {
          const names = ownItemNames.get(declaration.name);
          if (!names || !isInternalClass(declaration)) continue;
          for (const type of ITEM_TYPES) {
            if (!declaration[type]) continue;
            declaration[type] = declaration[type].filter(({ name }) => names[type].has(name));
          }
        }
      }
    },
  };
}
