export interface WarGridAiChatOptions {
  readonly enabled?: boolean;
  readonly scopes: readonly string[];
  readonly confirmMutations?: boolean;
}
export interface WarGridAiChatCommand {
  readonly op: string;
  readonly scope: string;
  readonly mutates: boolean;
}
export interface WarGridAiChatDecision {
  readonly status: 'disabled' | 'refused' | 'needs-confirmation' | 'run';
  readonly reason?: string;
}

/** Decides whether an assistant command may run given enabled flag, scopes and confirmation. */
export function decideAiChatCommand(
  options: WarGridAiChatOptions,
  command: WarGridAiChatCommand,
  confirmed = false,
): WarGridAiChatDecision {
  if (!options.enabled) return { status: 'disabled', reason: 'AI is off' };
  if (!options.scopes.includes(command.scope))
    return { status: 'refused', reason: `Scope ${command.scope} not granted` };
  if (command.mutates && options.confirmMutations !== false && !confirmed)
    return { status: 'needs-confirmation' };
  return { status: 'run' };
}
