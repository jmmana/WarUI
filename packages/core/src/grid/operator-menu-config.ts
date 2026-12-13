/** Configures the operator menu: allowed set, custom labels and order. */
export function configureGridOperatorMenu(
  all: readonly string[],
  options: {
    allowed?: readonly string[];
    labels?: Readonly<Record<string, string>>;
    order?: readonly string[];
  } = {},
) {
  const allowed = all.filter(
    (o) => !options.allowed || options.allowed.includes(o),
  );
  const rank = (o: string) => {
    const i = options.order?.indexOf(o) ?? -1;
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  return [...allowed]
    .sort((a, b) => rank(a) - rank(b) || all.indexOf(a) - all.indexOf(b))
    .map((id) => ({ id, label: options.labels?.[id] ?? id }));
}
