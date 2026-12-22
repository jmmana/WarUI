/** Copies the props without the keys a component handles itself. */
export function omitProps<Props extends object, Key extends keyof Props>(
  props: Props,
  keys: readonly Key[],
): Omit<Props, Key> {
  const copy = { ...props };
  for (const key of keys) delete copy[key];
  return copy;
}
