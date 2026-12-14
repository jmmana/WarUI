export interface WarGridDocsPageRecord {
  readonly id: string;
  readonly version: string;
  readonly text: string;
  readonly framework?: string;
}

/** Tool handlers for a documentation MCP server (search_docs, get_example, list_versions). */
export function createGridDocsMcpTools(
  pages: readonly WarGridDocsPageRecord[],
) {
  return {
    search_docs: (query: string, limit = 5) =>
      pages
        .filter((p) => p.text.toLowerCase().includes(query.toLowerCase()))
        .slice(0, limit)
        .map((p) => p.id),
    get_example: (feature: string, framework?: string) =>
      pages.find(
        (p) => p.id === feature && (!framework || p.framework === framework),
      )?.text,
    list_versions: () => [...new Set(pages.map((p) => p.version))].sort(),
  };
}
