/** MCP scaffold_grid and upgrade_plan handlers. */
export function createGridMcpScaffoldTools() {
  return {
    scaffold_grid(input: {
      framework: string;
      description: string;
      dataShape: Record<string, string>;
    }) {
      const columns = Object.entries(input.dataShape).map(([id, type]) => ({
        id,
        field: id,
        header: id.charAt(0).toUpperCase() + id.slice(1),
        type,
      }));
      return { framework: input.framework, notes: input.description, columns };
    },
    upgrade_plan(input: { from: number; to: number }) {
      const steps = Array.from(
        { length: Math.max(0, input.to - input.from) },
        (_, i) =>
          `Upgrade v${input.from + i} to v${input.from + i + 1}: run codemod, then review flagged options`,
      );
      return { steps };
    },
  };
}
