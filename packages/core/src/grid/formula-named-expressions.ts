export interface WarGridNamedExpression {
  readonly name: string;
  readonly expr: string;
  readonly scope?: string;
}

/** Registry of named ranges and expressions with sheet scopes. */
export function createNamedExpressions() {
  const items: WarGridNamedExpression[] = [];
  return {
    add(name: string, expr: string, scope?: string) {
      if (
        !/^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) ||
        /^[A-Z]{1,3}\d+$/i.test(name)
      )
        throw new Error(`Invalid name: ${name}`);
      if (items.some((i) => i.name === name && i.scope === scope))
        throw new Error(`Duplicate name: ${name}`);
      items.push({ name, expr, scope });
    },
    remove(name: string, scope?: string) {
      const i = items.findIndex((x) => x.name === name && x.scope === scope);
      if (i >= 0) items.splice(i, 1);
    },
    list: () => [...items],
    /** Sheet scope wins over global. */
    resolve(name: string, scope?: string) {
      return (
        items.find((x) => x.name === name && x.scope === scope) ??
        items.find((x) => x.name === name && !x.scope)
      )?.expr;
    },
    expand(formula: string, scope?: string) {
      return formula.replace(/\b[A-Za-z_][A-Za-z0-9_.]*\b/g, (w) => {
        const e = this.resolve(w, scope);
        return e === undefined ? w : `(${e})`;
      });
    },
  };
}
