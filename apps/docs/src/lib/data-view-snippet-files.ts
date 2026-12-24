/** The knob values the written sources stand for: none is the default. */
export const SNIPPET_VALUES = {
  density: 'compact',
  selection: 'multiple',
  count: '10',
  headers: false,
  onlyChanged: true,
};

export const SNIPPET_FILES = [
  { frame: 'react', path: './data-view-snippets/Example.tsx' },
  { frame: 'vue', path: './data-view-snippets/Example.vue' },
  { frame: 'angular', path: './data-view-snippets/example.component.ts' },
  {
    frame: 'blazor',
    path: '../../../../dotnet/samples/Shared/DataViewExample.razor',
  },
] as const;
