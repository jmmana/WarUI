/** Emits a development warning for WarTextBox. */
export function warn(message: string): void {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
    .process?.env;
  if (env?.NODE_ENV !== 'production') console.warn(`WarTextBox: ${message}`);
}
