/** FORM-A02-F24: the path types as the compiler sees them, and their budget. */
import { describe, expect, it } from 'vitest';
import { checkSnippet } from './form-type-check.js';

/** A form type with the given `Values`, and `setValue` as war-form types it. */
const createTypes = (values: string): string =>
  `import type { WarFormFieldPath, WarFormFieldPathValue } from './paths';
${values}
declare const form: {
  setValue<P extends WarFormFieldPath<Values>>(path: P, value: WarFormFieldPathValue<Values, P>): void;
};
`;

const check = (values: string, snippet: string) =>
  checkSnippet(snippet, false, createTypes(values));

/** 200 fields: 20 groups of 10, one of them a list. */
const LARGE = `interface Values {
${Array.from(
  { length: 20 },
  (_, group) =>
    `  g${group}: { ${Array.from({ length: 9 }, (_, i) => `f${i}: string`).join('; ')}; rows: { n: number }[] };`,
).join('\n')}
}`;

/** The budget of one check of a 200-field type, in milliseconds. */
const BUDGET = 2000;

describe('form path types in the compiler', () => {
  it('FORM-A02-F24 checks a 200-field type within the budget', async () => {
    // The first check loads the compiler; only the second is timed.
    await check('type Values = { a: string };', '');
    const start = performance.now();
    const found = await check(
      LARGE,
      "form.setValue('g19.f8', 'x');\nform.setValue('g0.rows[3].n', 1);\nform.setValue('g0.f9', 'x');",
    );
    expect(performance.now() - start).toBeLessThan(BUDGET);
    expect(found.map((one) => one.line)).toEqual([3]);
  }, 30_000);

  it('FORM-A02-F24 reaches optional, union and tuple paths', async () => {
    const values = `interface Values {
  address?: { city: string } | null;
  pay: { card: string } | { iban: string };
  range: [number, string];
}`;
    const found = await check(
      values,
      [
        "form.setValue('address.city', 'Cali');",
        "form.setValue('pay.card', '1');",
        "form.setValue('pay.iban', '2');",
        "form.setValue('range[1]', 'to');",
        "form.setValue('range[0]', 'from');",
        "form.setValue('range[2]', 1);",
      ].join('\n'),
    );
    expect(found.map((one) => one.line)).toEqual([5, 6]);
  }, 30_000);

  it('FORM-A02-F24 ends a recursive type six keys deep', async () => {
    const found = await check(
      'interface Node { name: string; child: Node }\ntype Values = Node;',
      "form.setValue('child.child.child.child.child.name', 'x');\nform.setValue('child.child.child.child.child.child.name', 'x');",
    );
    expect(found.map((one) => one.line)).toEqual([2]);
  }, 30_000);
});
