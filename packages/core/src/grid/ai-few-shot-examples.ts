export interface WarGridAiExample {
  readonly user: string;
  readonly commands: readonly { op: string }[];
  readonly reply: string;
}

/** Validates examples against the known command ops; returns the invalid indexes. */
export function validateAiExamples(
  examples: readonly WarGridAiExample[],
  knownOps: readonly string[],
): number[] {
  return examples.flatMap((e, i) =>
    e.commands.every((c) => knownOps.includes(c.op)) ? [] : [i],
  );
}

/** Builds the context messages sent to the adapter, including examples. */
export function buildAiContext(
  examples: readonly WarGridAiExample[],
  prompt: string,
): { role: string; content: string }[] {
  return [
    ...examples.flatMap((e) => [
      { role: 'user', content: e.user },
      {
        role: 'assistant',
        content: `${JSON.stringify(e.commands)} ${e.reply}`.trim(),
      },
    ]),
    { role: 'user', content: prompt },
  ];
}
