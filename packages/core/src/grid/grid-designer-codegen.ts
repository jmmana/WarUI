export interface WarGridDesign {
  readonly title: string;
  readonly columns: readonly { id: string; header: string; type?: string }[];
}

/** Generates framework source from a design document. */
export function generateGridFromDesign(
  design: WarGridDesign,
  framework: 'vanilla' | 'react',
): string {
  const cols = JSON.stringify(
    design.columns.map((c) => ({
      id: c.id,
      field: c.id,
      header: c.header,
      type: c.type,
    })),
  );
  if (framework === 'react')
    return `export function Grid({ rows }) {\n  return <WarGrid label=${JSON.stringify(design.title)} columns={${cols}} rowData={rows} />;\n}`;
  return `const grid = document.createElement('war-grid');\ngrid.label = ${JSON.stringify(design.title)};\ngrid.columns = ${cols};`;
}
