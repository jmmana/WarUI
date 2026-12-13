export interface WarGridElementMeta {
  readonly tagName: string;
  readonly attributes: readonly {
    name: string;
    type: string;
    description?: string;
  }[];
  readonly events?: readonly string[];
}

/** Builds a Custom Elements Manifest document for IDE tooling. */
export function buildGridCustomElementsManifest(
  elements: readonly WarGridElementMeta[],
) {
  return {
    schemaVersion: '1.0.0',
    modules: elements.map((e) => ({
      kind: 'javascript-module',
      path: `${e.tagName}.js`,
      declarations: [
        {
          kind: 'class',
          name: e.tagName,
          tagName: e.tagName,
          customElement: true,
          attributes: e.attributes,
          events: (e.events ?? []).map((name) => ({ name })),
        },
      ],
    })),
  };
}
