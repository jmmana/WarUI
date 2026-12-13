export interface WarGridAiUsage {
  readonly input: number;
  readonly output: number;
  readonly total: number;
}
export interface WarGridAiFeedback {
  readonly messageId: string;
  readonly commandIds: readonly string[];
  readonly rating: 'up' | 'down';
}

/** Normalises adapter usage, computing the total when absent. */
export function normalizeAiUsage(u: {
  input?: number;
  output?: number;
  total?: number;
}): WarGridAiUsage {
  const input = u.input ?? 0;
  const output = u.output ?? 0;
  return { input, output, total: u.total ?? input + output };
}

/** Sends feedback only if a handler is configured; never includes grid data. */
export async function submitAiFeedback(
  feedback: WarGridAiFeedback,
  handler?: (f: WarGridAiFeedback) => void | Promise<void>,
): Promise<boolean> {
  if (!handler) return false;
  await handler({
    messageId: feedback.messageId,
    commandIds: feedback.commandIds,
    rating: feedback.rating,
  });
  return true;
}
