export interface GridRazorColumn {
  readonly field: string;
  readonly header: string;
  readonly width?: number;
}

/** Resolves the property path of a selector such as `o => o.customer.name` without running it on real data. */
export function gridRazorFieldPath<T>(select: (row: T) => unknown): string {
  const path: string[] = [];
  const probe = (): unknown =>
    new Proxy(() => undefined, {
      get(_t, key) {
        if (typeof key === 'string') path.push(key);
        return probe();
      },
    });
  select(probe() as T);
  return path.join('.');
}

/** Server-side typed builder in the style of Html.WarUI().Grid<T>(): columns are lambdas, output is options plus a Razor-ready markup string. */
export class GridRazorBuilder<T> {
  private readonly cols: GridRazorColumn[] = [];
  private source = '';
  constructor(private readonly id: string) {}
  column(
    select: (row: T) => unknown,
    header: string,
    width?: number,
  ): GridRazorBuilder<T> {
    const field = gridRazorFieldPath(select);
    if (!field) throw new Error('column selector must read a property');
    this.cols.push(
      width === undefined ? { field, header } : { field, header, width },
    );
    return this;
  }
  dataSource(url: string): GridRazorBuilder<T> {
    this.source = url;
    return this;
  }
  options(): { columns: GridRazorColumn[]; dataSource: string } {
    return { columns: [...this.cols], dataSource: this.source };
  }
  render(): string {
    const json = JSON.stringify(this.options());
    return `<war-grid id="${this.id}" data-options='${json}'></war-grid>`;
  }
}
