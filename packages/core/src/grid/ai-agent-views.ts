export type WarGridAgentScope = 'view' | 'layout' | 'style' | 'data';

/** In schema-only mode, rejects any payload that contains row values. */
export function agentPayloadAllowed(
  payload: { schema?: unknown; rows?: readonly unknown[] },
  mode: 'schemaOnly' | 'full',
): boolean {
  return mode === 'full' || !payload.rows || payload.rows.length === 0;
}

/** Filters commands to the agent scopes and flags the ones needing data values. */
export function planAgentCommands(
  commands: readonly { op: string; scope: WarGridAgentScope }[],
  scopes: readonly WarGridAgentScope[],
): { allowed: string[]; clarify: string[] } {
  return {
    allowed: commands.filter((c) => scopes.includes(c.scope)).map((c) => c.op),
    clarify: commands.filter((c) => !scopes.includes(c.scope)).map((c) => c.op),
  };
}
