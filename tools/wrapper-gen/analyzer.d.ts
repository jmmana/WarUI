// Analyzer 0.11 exports these functions at runtime but omits them from its declarations.
declare module '@custom-elements-manifest/analyzer' {
  export const ts: typeof import('typescript');
  export function create(input: {
    modules: import('typescript').SourceFile[];
  }): import('./model.ts').Manifest;
}
