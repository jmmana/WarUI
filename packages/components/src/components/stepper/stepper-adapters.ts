/** Adapters from schemas and data rows to steps; only applications that import them pay for them. */
import type { WarStepperStep, WarStepperValidator } from './stepper-model.js';

/** A validator from any schema with a Zod-like `safeParse`. */
export function createSchemaValidator(schema: {
  safeParse(value: unknown): {
    success: boolean;
    error?: { issues: { path: PropertyKey[]; message: string }[] };
  };
}): WarStepperValidator {
  return ({ values, step }) => {
    const result = schema.safeParse(values[step.id ?? ''] ?? {});
    if (result.success) return true;
    return {
      errors: (result.error?.issues ?? []).map((found) => ({
        field: found.path.map(String).join('.'),
        message: found.message,
      })),
    };
  };
}

/** Turns data rows with any of the common key names into steps. */
export function createStepsFromRows(rows: unknown): WarStepperStep[] {
  return (rows as Record<string, unknown>[]).map((row) => {
    const pick = (...keys: string[]) => {
      const value = keys.map((key) => row[key]).find((found) => found != null);
      return typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : undefined;
    };
    return {
      id: pick('id', 'key'),
      label: pick('label', 'name', 'title'),
      content: pick('content', 'body', 'description'),
    };
  });
}
